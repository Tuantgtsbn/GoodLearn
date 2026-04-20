import dotenv from 'dotenv';

// Load environment variables first
if (process.env.NODE_ENV !== 'production') {
    dotenv.config({
        path: `.env.${process.env.NODE_ENV || 'development'}`,
    });
}

import { Worker } from 'bullmq';
import redis from '@src/config/redis';
import prisma from '@src/config/prisma';
import { QUOTA_COSTS, isQuotaEnabled } from '@src/config/quota';
import { Prisma } from '@prisma/client';
import quotaService from '@src/services/quota.service';
import {
    buildChatSseEvent,
    publishChatSseEvent,
} from '@src/services/chatSseEventBus.service';
import { z } from 'zod';
import { FLASHCARD_QUEUE_NAME, FlashcardQueueJobData } from '@src/config/queue';

type StageStatus = 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';

type TimelineStage = {
    stageId: string;
    title: string;
    status: StageStatus;
    progress: number;
    message: string;
    at: string;
};

const OPENROUTER_CHAT_COMPLETIONS_URL =
    'https://openrouter.ai/api/v1/chat/completions';

const flashcardOutputSchema = z.object({
    title: z.string().trim().min(1).max(255).catch('Bo flashcard moi'),
    description: z
        .string()
        .trim()
        .max(500)
        .catch('Bo flashcard duoc tao boi AI')
        .optional(),
    cards: z
        .array(
            z.object({
                type: z
                    .enum([
                        'BASIC',
                        'MULTIPLE_CHOICE',
                        'TRUE_FALSE',
                        'FILL_IN_THE_BLANK',
                    ])
                    .optional(),
                frontContent: z.string().trim().min(1),
                backContent: z.string().trim().min(1),
                cardOrder: z.number().int().min(0).optional(),
            })
        )
        .min(1),
});

type FlashcardOutput = z.infer<typeof flashcardOutputSchema>;

const toPrismaNullableJsonInput = (
    value: unknown
): Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput => {
    if (value === null) {
        return Prisma.JsonNull;
    }

    return value as Prisma.InputJsonValue;
};

const toRecord = (value: unknown): Record<string, unknown> => {
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        return value as Record<string, unknown>;
    }

    return {};
};

const toTimelineStage = (value: unknown): TimelineStage | null => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return null;
    }

    const record = value as Record<string, unknown>;
    const status = String(record.status ?? 'IN_PROGRESS') as StageStatus;
    const progress = Number(record.progress ?? 0);

    if (!Number.isFinite(progress)) {
        return null;
    }

    return {
        stageId: String(record.stageId ?? ''),
        title: String(record.title ?? ''),
        status,
        progress,
        message: String(record.message ?? ''),
        at: String(record.at ?? new Date().toISOString()),
    };
};

const buildTimelineMetadata = (
    baseMetadata: Record<string, unknown>,
    timeline: TimelineStage[],
    currentStage: TimelineStage,
    payload: FlashcardQueueJobData
) => {
    return {
        ...baseMetadata,
        tool: 'create_flashcard',
        jobId: payload.generationJobId,
        conversationId: payload.conversationId,
        toolCallId: payload.toolCallId,
        timelineVersion: 1,
        currentStage,
        timeline,
    };
};

const appendTimelineToToolMessage = async (
    payload: FlashcardQueueJobData,
    baseMetadata: Record<string, unknown>,
    timeline: TimelineStage[],
    input: {
        stageId: string;
        title: string;
        status: StageStatus;
        progress: number;
        message: string;
    }
) => {
    const stage: TimelineStage = {
        ...input,
        at: new Date().toISOString(),
    };

    timeline.push(stage);

    const metadata = buildTimelineMetadata(
        baseMetadata,
        timeline,
        stage,
        payload
    );

    await prisma.chatMessage.updateMany({
        where: {
            conversationId: payload.conversationId,
            generationJobId: payload.generationJobId,
            toolCallId: payload.toolCallId,
            role: 'tool',
        },
        data: {
            metadata: toPrismaNullableJsonInput(metadata),
        },
    });

    const stageEvent = await buildChatSseEvent({
        eventType: 'tool.job.stage_changed',
        conversationId: payload.conversationId,
        generationJobId: payload.generationJobId,
        toolCallId: payload.toolCallId,
        toolName: 'create_flashcard',
        payload: {
            status: stage.status,
            progress: stage.progress,
            timelineVersion: 1,
            stage,
        },
    });

    await publishChatSseEvent(stageEvent);
};

const publishFlashcardProgressEvent = async (
    payload: FlashcardQueueJobData,
    progress: number,
    status:
        | 'PENDING'
        | 'IN_PROGRESS'
        | 'COMPLETED'
        | 'FAILED'
        | 'CANCELED' = 'IN_PROGRESS',
    message: string | null = null
) => {
    const progressEvent = await buildChatSseEvent({
        eventType: 'tool.job.progress',
        conversationId: payload.conversationId,
        generationJobId: payload.generationJobId,
        toolCallId: payload.toolCallId,
        toolName: 'create_flashcard',
        payload: {
            status,
            progress,
            message,
            etaSeconds: null,
        },
    });

    await publishChatSseEvent(progressEvent);
};

const updateGenerationProgress = async (
    payload: FlashcardQueueJobData,
    generationJobId: string,
    progress: number,
    job: { updateProgress: (value: number) => Promise<void> },
    extraData?: {
        status?: 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
        startedAt?: Date;
        finishedAt?: Date;
        errorMessage?: string | null;
    }
) => {
    await prisma.generationJob.update({
        where: { id: generationJobId },
        data: {
            progress,
            ...(extraData?.status ? { status: extraData.status } : {}),
            ...(extraData?.startedAt ? { startedAt: extraData.startedAt } : {}),
            ...(extraData?.finishedAt
                ? { finishedAt: extraData.finishedAt }
                : {}),
            ...(extraData?.errorMessage !== undefined
                ? { errorMessage: extraData.errorMessage }
                : {}),
        },
    });

    await job.updateProgress(progress);

    await publishFlashcardProgressEvent(
        payload,
        progress,
        extraData?.status ?? 'IN_PROGRESS',
        null
    );
};

const parseJsonFromModelText = (rawText: string) => {
    const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenced?.[1] ?? rawText;
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');

    const jsonText =
        firstBrace >= 0 && lastBrace > firstBrace
            ? candidate.slice(firstBrace, lastBrace + 1)
            : candidate;

    return JSON.parse(jsonText);
};

const generateFlashcardsByOpenRouter = async (
    payload: FlashcardQueueJobData
): Promise<FlashcardOutput> => {
    const openRouterApiKey = process.env.OPENROUTER_API_KEY;
    if (!openRouterApiKey) {
        throw new Error('Thiếu cấu hình OPENROUTER_API_KEY');
    }

    const model =
        process.env.OPENROUTER_FLASHCARD_MODEL ||
        process.env.OPENROUTER_DEFAULT_MODEL ||
        'openai/gpt-4o-mini';

    const response = await fetch(OPENROUTER_CHAT_COMPLETIONS_URL, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${openRouterApiKey}`,
            'Content-Type': 'application/json',
            ...(process.env.OPENROUTER_REFERER
                ? { 'HTTP-Referer': process.env.OPENROUTER_REFERER }
                : {}),
            'X-Title': 'GoodLearn Flashcard Worker',
        },
        body: JSON.stringify({
            model,
            messages: [
                {
                    role: 'system',
                    content:
                        'You are a strict JSON generator for flashcards. Return JSON only.',
                },
                {
                    role: 'user',
                    content: payload.prompt,
                },
            ],
            provider: {
                sort: {
                    by: 'throughput',
                    partition: 'none',
                },
            },
            temperature: 0.2,
        }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            `OpenRouter flashcard generation lỗi: ${errorText || response.statusText}`
        );
    }

    const data = (await response.json()) as {
        choices?: Array<{
            message?: {
                content?: string | Array<{ text?: string }>;
            };
        }>;
    };

    const content = data.choices?.[0]?.message?.content;
    const contentText =
        typeof content === 'string'
            ? content
            : Array.isArray(content)
              ? content.map((part) => part.text ?? '').join('')
              : '';

    if (!contentText.trim()) {
        throw new Error('OpenRouter không trả về nội dung flashcard');
    }

    const parsedJson = parseJsonFromModelText(contentText);
    const validated = flashcardOutputSchema.parse(parsedJson);

    const exactCards = validated.cards.slice(0, payload.num_cards);
    if (exactCards.length < payload.num_cards) {
        throw new Error(
            `Model trả về ${exactCards.length} card, không đủ ${payload.num_cards} card yêu cầu`
        );
    }

    return {
        ...validated,
        cards: exactCards.map((card, index) => ({
            ...card,
            type: card.type ?? 'BASIC',
            cardOrder: index,
        })),
    };
};

const worker = new Worker<FlashcardQueueJobData>(
    FLASHCARD_QUEUE_NAME,
    async (job) => {
        if (job.name !== 'generate-flashcard') {
            console.log(`Skip unsupported job: ${job.name}`);
            return;
        }

        const payload = job.data;

        const toolMessage = await prisma.chatMessage.findFirst({
            where: {
                conversationId: payload.conversationId,
                generationJobId: payload.generationJobId,
                toolCallId: payload.toolCallId,
                role: 'tool',
            },
            select: {
                metadata: true,
            },
        });

        const baseMetadata = toRecord(toolMessage?.metadata);
        const existingTimelineRaw = baseMetadata.timeline;
        const timeline: TimelineStage[] = Array.isArray(existingTimelineRaw)
            ? existingTimelineRaw
                  .map((item) => toTimelineStage(item))
                  .filter((item): item is TimelineStage => item !== null)
            : [];

        try {
            await updateGenerationProgress(
                payload,
                payload.generationJobId,
                15,
                job,
                {
                    status: 'IN_PROGRESS',
                    startedAt: new Date(),
                    errorMessage: null,
                }
            );
            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'worker_received',
                title: 'Worker received job',
                status: 'IN_PROGRESS',
                progress: 15,
                message: 'Worker da nhan job va bat dau tao flashcard.',
            });

            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'llm_generating',
                title: 'Generate flashcards by LLM',
                status: 'IN_PROGRESS',
                progress: 35,
                message: 'Dang goi OpenRouter de sinh bo flashcard JSON.',
            });

            const generated = await generateFlashcardsByOpenRouter(payload);
            await updateGenerationProgress(
                payload,
                payload.generationJobId,
                55,
                job
            );
            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'llm_completed',
                title: 'LLM generation completed',
                status: 'COMPLETED',
                progress: 55,
                message: `Model da tra ve du lieu va validate thanh cong ${generated.cards.length} card.`,
            });

            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'persist_in_progress',
                title: 'Persist flashcard set',
                status: 'IN_PROGRESS',
                progress: 75,
                message: 'Dang luu flashcard_set va flashcards vao database.',
            });

            const modelName =
                process.env.OPENROUTER_FLASHCARD_MODEL ||
                process.env.OPENROUTER_DEFAULT_MODEL ||
                'openai/gpt-4o-mini';

            const createdSet = await prisma.flashcardSet.create({
                data: {
                    userId: payload.userId,
                    title:
                        generated.title.length > 255
                            ? `${generated.title.slice(0, 252)}...`
                            : generated.title,
                    description: generated.description ?? null,
                    aiModel: modelName,
                    generationStatus: 'COMPLETED',
                    isPublic: false,
                    isFeatured: false,
                    flashcards: {
                        create: generated.cards.map((card, index) => ({
                            type: card.type ?? 'BASIC',
                            frontContent: card.frontContent,
                            backContent: card.backContent,
                            cardOrder: index,
                        })),
                    },
                },
                select: {
                    id: true,
                },
            });

            await updateGenerationProgress(
                payload,
                payload.generationJobId,
                90,
                job
            );
            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'persist_completed',
                title: 'Flashcards persisted',
                status: 'COMPLETED',
                progress: 90,
                message: 'Da luu xong bo flashcard vao database.',
            });

            await prisma.generationJob.update({
                where: { id: payload.generationJobId },
                data: {
                    status: 'COMPLETED',
                    progress: 100,
                    resultType: 'flashcard_set',
                    resultId: createdSet.id,
                    finishedAt: new Date(),
                    errorMessage: null,
                },
            });
            await job.updateProgress(100);

            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'job_completed',
                title: 'Flashcard generation completed',
                status: 'COMPLETED',
                progress: 100,
                message: 'Pipeline tao flashcard da hoan tat thanh cong.',
            });

            const completedEvent = await buildChatSseEvent({
                eventType: 'tool.job.completed',
                conversationId: payload.conversationId,
                generationJobId: payload.generationJobId,
                toolCallId: payload.toolCallId,
                toolName: 'create_flashcard',
                payload: {
                    status: 'COMPLETED',
                    progress: 100,
                    resultType: 'flashcard_set',
                    resultId: createdSet.id,
                    resultUrl: null,
                    summary: 'Flashcard tao thanh cong.',
                },
            });

            await publishChatSseEvent(completedEvent);

            return {
                generationJobId: payload.generationJobId,
                status: 'COMPLETED',
                flashcardSetId: createdSet.id,
            };
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : 'Pipeline tao flashcard that bai';

            await updateGenerationProgress(
                payload,
                payload.generationJobId,
                100,
                job,
                {
                    status: 'FAILED',
                    finishedAt: new Date(),
                    errorMessage: message,
                }
            );
            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'job_failed',
                title: 'Flashcard generation failed',
                status: 'FAILED',
                progress: 100,
                message,
            });

            const failedEvent = await buildChatSseEvent({
                eventType: 'tool.job.failed',
                conversationId: payload.conversationId,
                generationJobId: payload.generationJobId,
                toolCallId: payload.toolCallId,
                toolName: 'create_flashcard',
                payload: {
                    status: 'FAILED',
                    progress: 100,
                    error: {
                        code: 'FLASHCARD_GENERATION_FAILED',
                        message,
                        retriable: false,
                    },
                },
            });

            await publishChatSseEvent(failedEvent);

            throw error;
        }
    },
    {
        connection: redis,
        concurrency: 5,
    }
);

worker.on('completed', (job) => {
    console.log(`[flashcard-worker] Job ${job.id} done`);
});

worker.on('failed', async (job, err) => {
    console.error(`[flashcard-worker] Job ${job?.id} failed`, err);

    const payload = job?.data as FlashcardQueueJobData | undefined;
    const generationJobId = payload?.generationJobId;
    if (!generationJobId || !payload) {
        return;
    }

    await prisma.generationJob.update({
        where: { id: generationJobId },
        data: {
            status: 'FAILED',
            finishedAt: new Date(),
            errorMessage: err.message,
        },
    });

    if (!isQuotaEnabled()) {
        return;
    }

    const attemptsConfigured = Number(job?.opts?.attempts ?? 1);
    const attemptsMade = Number(job?.attemptsMade ?? 0);

    if (attemptsMade < attemptsConfigured) {
        return;
    }

    const reservedRecord = await prisma.quotaLedger.findFirst({
        where: {
            userId: payload.userId,
            actionType: 'FLASHCARD_USAGE',
            flashcardDelta: -QUOTA_COSTS.FLASHCARD_GENERATION,
            referenceType: 'generation_job',
            referenceId: generationJobId,
        },
        select: { id: true },
    });

    if (!reservedRecord) {
        return;
    }

    const existingRefund = await prisma.quotaLedger.findFirst({
        where: {
            userId: payload.userId,
            actionType: 'REFUND',
            flashcardDelta: QUOTA_COSTS.FLASHCARD_GENERATION,
            referenceType: 'generation_job',
            referenceId: generationJobId,
        },
        select: { id: true },
    });

    if (existingRefund) {
        return;
    }

    await quotaService.refundQuota({
        userId: payload.userId,
        actionType: 'REFUND',
        flashcardDelta: QUOTA_COSTS.FLASHCARD_GENERATION,
        referenceType: 'generation_job',
        referenceId: generationJobId,
        description: `Refund quota for failed flashcard generation job ${generationJobId}`,
    });
});

worker.on('error', (err) => {
    console.error('Worker error:', err);
});

async function shutdown() {
    console.log('[flashcard-worker] shutting down...');
    await worker.close();
    await redis.quit();
    await prisma.$disconnect();
    process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

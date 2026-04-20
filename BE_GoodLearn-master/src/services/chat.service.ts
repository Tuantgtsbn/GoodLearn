import {
    ChatStreamRequestDataDto,
    ListChatConversationQueryDataDto,
    ListChatMessageQueryDataDto,
} from '@src/dtos/chat.dto';
import {
    createGenerationJob,
    updateGenerationJobQueueId,
    createChatConversation,
    createChatMessage,
    findFlashcardSetsByIds,
    findChatConversationById,
    findChatMessageByIdWithConversation,
    findVideosByIds,
    listChatConversationsWithPagination,
    listChatMessagesWithPagination,
    listRecentMessagesForContext,
    touchConversationUpdatedAt,
    updateChatMessageLike,
} from '@src/daos/chat.dao';
import {
    enqueueFlashcardGenerationJob,
    enqueueVideoGenerationJob,
} from '@src/config/queue';
import { QUOTA_COSTS, isQuotaEnabled } from '@src/config/quota';
import { getPublicUrl } from '@src/helpers/upload';
import { CustomError, ErrorType } from '@src/core/Error';
import { GenerationJobType } from '@prisma/client';
import quotaService from '@src/services/quota.service';
import { z } from 'zod';
import {
    buildChatSseEvent,
    publishChatSseEvent,
} from '@src/services/chatSseEventBus.service';

const CHAT_SYSTEM_PROMPT = `Bạn là Study Assistant của GoodLearn.
Mặc định trả lời tiếng Việt, rõ ràng, có cấu trúc.
Tập trung hỗ trợ học tập chính xác, thực tế và dễ hiểu.
Tool hợp lệ:
- create_video(topic, style?, duration?, language?)
- create_flashcard(topic, num_cards?, difficulty?, language?)
Chỉ gọi tool khi người dùng yêu cầu rõ ràng việc tạo nội dung:
- create_video: chỉ khi có ý định tạo (ví dụ: tạo/create/generate/làm) và có từ khóa video/clip.
- create_flashcard: chỉ khi có ý định tạo (ví dụ: tạo/create/generate/làm) và có từ khóa flashcard/thẻ ghi nhớ.
Nếu không thỏa điều kiện trên, trả lời kiến thức trực tiếp, không gọi tool.
Nếu thiếu tham số bắt buộc khi đã đủ điều kiện gọi tool, hãy hỏi lại ngắn gọn.`;

const createVideoArgsSchema = z.object({
    topic: z.string().min(1),
    style: z.enum(['educational', 'storytelling', 'funny']).optional(),
    duration: z.number().int().min(15).max(600).optional(),
    language: z.string().min(2).max(30).optional(),
});

const createFlashcardArgsSchema = z.object({
    topic: z.string().min(1),
    num_cards: z.number().int().min(3).max(50).optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    language: z.string().min(2).max(30).optional(),
});

const TOOL_DEFINITIONS = [
    {
        type: 'function',
        function: {
            name: 'create_video',
            description: 'Generate a study video from a topic',
            parameters: {
                type: 'object',
                properties: {
                    topic: { type: 'string', description: 'Main topic' },
                    style: {
                        type: 'string',
                        enum: ['educational', 'storytelling', 'funny'],
                    },
                    duration: { type: 'number', description: 'seconds' },
                    language: { type: 'string' },
                },
                required: ['topic'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'create_flashcard',
            description: 'Generate flashcards for study from a topic',
            parameters: {
                type: 'object',
                properties: {
                    topic: { type: 'string', description: 'Main topic' },
                    num_cards: { type: 'number', description: '3-50 cards' },
                    difficulty: {
                        type: 'string',
                        enum: ['easy', 'medium', 'hard'],
                    },
                    language: { type: 'string' },
                },
                required: ['topic'],
            },
        },
    },
] as const;

const TOOLWORD_VIDEO_REGEX = /\b(video|clip)\b/;
const TOOLWORD_FLASHCARD_REGEX = /\b(flash\s*card|flashcard|the\s*ghi\s*nho)\b/;
const TOOLWORD_CREATE_REGEX = /\b(tao|create|generate|lam)\b/;
const ADULT_CONTENT_REGEX =
    /\b(sexy|goi\s*duc|nguoi\s*lon|18\+|adult|porn|khoe\s*than|nhay\s*cam)\b/;
const ADULT_VIDEO_BLOCK_MESSAGE =
    'Thể loại này bị cấm trong hệ thống của chúng tôi. Bạn hãy tạo video thể loại khác, đặc biệt là giáo dục';
const OPENROUTER_STREAM_TIMEOUT_MS = Number(
    process.env.OPENROUTER_STREAM_TIMEOUT_MS || 180000
);

const normalizeToolIntentText = (value: string) => {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
};

const resolveAllowedToolsByMessage = (message: string) => {
    const normalizedMessage = normalizeToolIntentText(message);
    const hasCreateIntent = TOOLWORD_CREATE_REGEX.test(normalizedMessage);

    if (!hasCreateIntent) {
        return [] as Array<(typeof TOOL_DEFINITIONS)[number]>;
    }

    const allowedTools: Array<(typeof TOOL_DEFINITIONS)[number]> = [];

    if (TOOLWORD_VIDEO_REGEX.test(normalizedMessage)) {
        const videoTool = TOOL_DEFINITIONS.find(
            (tool) => tool.function.name === 'create_video'
        );
        if (videoTool) {
            allowedTools.push(videoTool);
        }
    }

    if (TOOLWORD_FLASHCARD_REGEX.test(normalizedMessage)) {
        const flashcardTool = TOOL_DEFINITIONS.find(
            (tool) => tool.function.name === 'create_flashcard'
        );
        if (flashcardTool) {
            allowedTools.push(flashcardTool);
        }
    }

    return allowedTools;
};

const isBlockedAdultVideoRequest = (message: string) => {
    const normalizedMessage = normalizeToolIntentText(message);

    return (
        TOOLWORD_CREATE_REGEX.test(normalizedMessage) &&
        TOOLWORD_VIDEO_REGEX.test(normalizedMessage) &&
        ADULT_CONTENT_REGEX.test(normalizedMessage)
    );
};

const buildFlashcardPrompt = (args: {
    topic: string;
    num_cards: number;
    difficulty: 'easy' | 'medium' | 'hard';
    language: string;
}) => {
    return `Bạn là chuyên gia thiết kế flashcard học tập chất lượng cao.
Nhiệm vụ: tạo flashcard đúng cấp độ đầu vào và dễ học, chính xác, không bịa thông tin.

Đầu vào:
- Topic: ${args.topic}
- Số lượng thẻ: ${args.num_cards}
- Độ khó: ${args.difficulty}
- Ngôn ngữ: ${args.language}

Yêu cầu chất lượng:
1) Nội dung đúng chủ đề, đúng độ khó.
2) Mỗi thẻ ngắn gọn, rõ nghĩa, không mơ hồ.
3) Tránh trùng lặp, tăng tính bao phủ kiến thức.
4) Ngôn ngữ tự nhiên, phù hợp người học.

Trả về JSON thuần theo cấu trúc:
{
  "title": "string",
  "description": "string",
  "cards": [
    {
      "type": "BASIC",
      "frontContent": "string",
      "backContent": "string",
      "cardOrder": 0
    }
  ]
}

Ràng buộc:
- Số lượng cards đúng bằng ${args.num_cards}.
- Mỗi card có frontContent/backContent có ý nghĩa học tập rõ ràng.
- Không thêm text ngoài JSON.`;
};

type StreamCallbacks = {
    onToken: (token: string) => void;
    onToolResult: (payload: {
        tool: 'create_video' | 'create_flashcard';
        jobId: string;
        args: Record<string, unknown>;
        conversationId: string;
        toolCallId: string;
    }) => void;
    onDone: (payload: {
        conversationId: string;
        assistantMessageId: string;
        finishReason: string | null;
    }) => void;
};

const ensureConversationOwnership = async (
    conversationId: string,
    userId: string
) => {
    const conversation = await findChatConversationById(conversationId);

    if (!conversation) {
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'Không tìm thấy cuộc hội thoại'
        );
    }

    if (conversation.userId !== userId) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'Bạn không có quyền truy cập cuộc hội thoại này'
        );
    }

    return conversation;
};

const createConversationTitleFromMessage = (message: string) => {
    const normalized = message.trim().replace(/\s+/g, ' ');
    if (normalized.length <= 80) {
        return normalized;
    }

    return `${normalized.slice(0, 80)}...`;
};

const listConversations = async (
    query: ListChatConversationQueryDataDto,
    userId: string
) => {
    const result = await listChatConversationsWithPagination(userId, query);

    return {
        data: result.data.map((item) => ({
            id: item.id,
            title: item.title,
            subject: item.subject,
            gradeLevel: item.gradeLevel,
            messageCount: item._count.messages,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
        })),
        metadata: result.metadata,
    };
};

const listMessages = async (
    conversationId: string,
    query: ListChatMessageQueryDataDto,
    userId: string
) => {
    await ensureConversationOwnership(conversationId, userId);
    const result = await listChatMessagesWithPagination(conversationId, query);

    const isObjectRecord = (value: unknown): value is Record<string, unknown> =>
        typeof value === 'object' && value !== null && !Array.isArray(value);

    const videoIds = Array.from(
        new Set(
            result.data
                .map((message) => message.generationJob)
                .filter((job): job is NonNullable<typeof job> =>
                    Boolean(
                        job &&
                        job.resultType === 'video' &&
                        typeof job.resultId === 'string' &&
                        job.resultId.length > 0
                    )
                )
                .map((job) => job.resultId as string)
        )
    );

    const flashcardSetIds = Array.from(
        new Set(
            result.data
                .map((message) => message.generationJob)
                .filter((job): job is NonNullable<typeof job> =>
                    Boolean(
                        job &&
                        job.resultType === 'flashcard_set' &&
                        typeof job.resultId === 'string' &&
                        job.resultId.length > 0
                    )
                )
                .map((job) => job.resultId as string)
        )
    );

    const [videos, flashcardSets] = await Promise.all([
        findVideosByIds(videoIds),
        findFlashcardSetsByIds(flashcardSetIds),
    ]);

    const videoById = new Map(videos.map((item) => [item.id, item]));
    const flashcardSetById = new Map(
        flashcardSets.map((item) => [item.id, item])
    );

    const data = result.data.map((message) => {
        const job = message.generationJob;
        if (!job?.resultId) {
            return message;
        }

        const metadata = isObjectRecord(message.metadata)
            ? message.metadata
            : {};

        if (job.resultType === 'video') {
            const video = videoById.get(job.resultId);
            if (!video) {
                return message;
            }

            const resolvedVideoUrl =
                getPublicUrl(message.attachmentUrl || video.videoUrl || '') ||
                null;

            return {
                ...message,
                hasAttachment:
                    message.hasAttachment || Boolean(resolvedVideoUrl),
                attachmentType:
                    message.attachmentType ||
                    (resolvedVideoUrl ? 'video' : message.attachmentType),
                attachmentUrl: resolvedVideoUrl,
                metadata: {
                    ...metadata,
                    videoId: video.id,
                    videoTitle: video.title,
                    videoDescription: video.description,
                    videoUrl: resolvedVideoUrl,
                    resultUrl: resolvedVideoUrl,
                },
            };
        }

        if (job.resultType === 'flashcard_set') {
            const flashcardSet = flashcardSetById.get(job.resultId);
            if (!flashcardSet) {
                return message;
            }

            return {
                ...message,
                metadata: {
                    ...metadata,
                    flashcardSetId: flashcardSet.id,
                    flashcardSetTitle: flashcardSet.title,
                    flashcardSetDescription: flashcardSet.description,
                    resultId: flashcardSet.id,
                },
            };
        }

        return message;
    });

    return {
        data,
        metadata: result.metadata,
    };
};

const updateLike = async (
    messageId: string,
    like: boolean | null,
    userId: string
) => {
    const message = await findChatMessageByIdWithConversation(messageId);

    if (!message) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Không tìm thấy tin nhắn');
    }

    if (message.conversation.userId !== userId) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'Bạn không có quyền cập nhật tin nhắn này'
        );
    }

    const updated = await updateChatMessageLike(messageId, like);

    return {
        messageId: updated.messageId,
        like: updated.like,
    };
};

const streamTextToText = async (
    input: ChatStreamRequestDataDto,
    userId: string,
    callbacks: StreamCallbacks,
    signal?: AbortSignal
) => {
    const openRouterApiKey = process.env.OPENROUTER_API_KEY;
    if (!openRouterApiKey) {
        throw new CustomError(
            ErrorType.BAD_REQUEST,
            'Thiếu cấu hình OPENROUTER_API_KEY'
        );
    }

    const model =
        input.model ||
        process.env.OPENROUTER_DEFAULT_MODEL ||
        'qwen/qwen3.5-plus-02-15';

    if (isQuotaEnabled()) {
        const hasChatQuota = await quotaService.hasQuota(userId, {
            chatMessageDelta: QUOTA_COSTS.CHAT_MESSAGE,
        });

        if (!hasChatQuota) {
            throw new CustomError(
                ErrorType.ToManyRequest,
                'Bạn đã hết lượt chat. Vui lòng nâng cấp gói để tiếp tục.'
            );
        }
    }

    const conversation = input.conversationId
        ? await ensureConversationOwnership(input.conversationId, userId)
        : await createChatConversation(
              userId,
              createConversationTitleFromMessage(input.message)
          );

    await createChatMessage({
        conversationId: conversation.id,
        role: 'user',
        type: 'text',
        content: input.message,
    });

    await touchConversationUpdatedAt(conversation.id);

    if (isBlockedAdultVideoRequest(input.message)) {
        const assistantMessage = await createChatMessage({
            conversationId: conversation.id,
            role: 'assistant',
            type: 'text',
            content: ADULT_VIDEO_BLOCK_MESSAGE,
            provider: 'openrouter',
            model,
            finishReason: 'blocked',
            metadata: {
                policy: 'adult_video_blocked',
            },
        });

        await touchConversationUpdatedAt(conversation.id);

        callbacks.onDone({
            conversationId: conversation.id,
            assistantMessageId: assistantMessage.messageId,
            finishReason: 'blocked',
        });

        return;
    }

    const contextMessages = await listRecentMessagesForContext(
        conversation.id,
        30
    );

    const messages = [
        {
            role: 'system',
            content: CHAT_SYSTEM_PROMPT,
        },
        ...contextMessages
            .filter((m) =>
                ['user', 'assistant', 'system'].includes(m.role.toLowerCase())
            )
            .map((m) => ({
                role: m.role.toLowerCase(),
                content: m.content,
            })),
    ];

    console.log('Context messages for OpenRouter:', messages);

    // Kết hợp signal từ client + timeout upstream (configurable) để tránh treo vô hạn.
    let fetchSignal: AbortSignal | null = null;
    if (signal) {
        const timeoutSignal = AbortSignal.timeout(OPENROUTER_STREAM_TIMEOUT_MS);
        const abortController = new AbortController();

        // Nếu client abort trước → pass client abort
        signal.addEventListener('abort', () => {
            console.log('[streamTextToText] Client signal aborted');
            abortController.abort();
        });

        timeoutSignal.addEventListener('abort', () => {
            console.log(
                `[streamTextToText] Backend timeout (${OPENROUTER_STREAM_TIMEOUT_MS}ms) reached`
            );
            abortController.abort();
        });

        fetchSignal = abortController.signal;
    } else {
        fetchSignal = AbortSignal.timeout(OPENROUTER_STREAM_TIMEOUT_MS);
    }

    const allowedTools = resolveAllowedToolsByMessage(input.message);
    const allowedToolNames = new Set<string>(
        allowedTools.map((tool) => tool.function.name)
    );

    const response = await fetch(
        'https://openrouter.ai/api/v1/chat/completions',
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${openRouterApiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model,
                messages,
                stream: true,
                provider: {
                    sort: {
                        by: 'throughput',
                        partition: 'none',
                    },
                },
                ...(allowedTools.length > 0
                    ? {
                          tools: allowedTools,
                          parallel_tool_calls: false,
                      }
                    : {}),
                ...(input.temperature !== undefined
                    ? { temperature: input.temperature }
                    : {}),
                ...(input.maxTokens !== undefined
                    ? { max_tokens: input.maxTokens }
                    : {}),
            }),
            signal: fetchSignal,
        }
    );

    console.log(response);

    if (!response.ok) {
        const errorText = await response.text();
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            `OpenRouter lỗi: ${errorText || response.statusText}`
        );
    }

    if (!response.body) {
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            'Không nhận được dữ liệu stream từ OpenRouter'
        );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = '';
    let assistantContent = '';
    let finishReason: string | null = null;

    const toolCalls = new Map<
        number,
        {
            id: string;
            name: string;
            argumentsText: string;
        }
    >();
    const toolCallOrder: number[] = [];

    const processEventChunk = (chunk: string) => {
        const lines = chunk
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);

        for (const line of lines) {
            if (!line.startsWith('data:')) {
                continue;
            }

            const payloadText = line.slice(5).trim();
            if (!payloadText || payloadText === '[DONE]') {
                continue;
            }

            let payload: any;
            try {
                payload = JSON.parse(payloadText);
            } catch {
                continue;
            }

            const token = payload?.choices?.[0]?.delta?.content;
            if (typeof token === 'string' && token.length > 0) {
                assistantContent += token;
                callbacks.onToken(token);
            }

            const deltaToolCalls = payload?.choices?.[0]?.delta?.tool_calls;
            if (Array.isArray(deltaToolCalls)) {
                for (const deltaToolCall of deltaToolCalls) {
                    const idx =
                        typeof deltaToolCall?.index === 'number'
                            ? deltaToolCall.index
                            : 0;
                    const isNewToolCall = !toolCalls.has(idx);

                    const current = toolCalls.get(idx) || {
                        id: '',
                        name: '',
                        argumentsText: '',
                    };

                    if (typeof deltaToolCall?.id === 'string') {
                        current.id = deltaToolCall.id;
                    }

                    if (typeof deltaToolCall?.function?.name === 'string') {
                        current.name = deltaToolCall.function.name;
                    }

                    if (
                        typeof deltaToolCall?.function?.arguments === 'string'
                    ) {
                        current.argumentsText +=
                            deltaToolCall.function.arguments;
                    }

                    toolCalls.set(idx, current);
                    if (isNewToolCall) {
                        toolCallOrder.push(idx);
                    }
                }
            }

            const reason = payload?.choices?.[0]?.finish_reason;
            if (typeof reason === 'string' && reason.length > 0) {
                finishReason = reason;
            }
        }
    };

    // eslint-disable-next-line no-constant-condition
    while (true) {
        const { done, value } = await reader.read();
        if (done) {
            break;
        }

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() || '';

        for (const event of events) {
            processEventChunk(event);
        }
    }

    if (buffer.trim().length > 0) {
        processEventChunk(buffer);
    }

    if (toolCalls.size > 0) {
        const latestToolCallIndex = toolCallOrder.at(-1);
        const selectedToolCall =
            latestToolCallIndex !== undefined
                ? toolCalls.get(latestToolCallIndex)
                : Array.from(toolCalls.values()).at(-1);

        if (!selectedToolCall) {
            throw new CustomError(
                ErrorType.INTERNAL_ERROR,
                'Không xác định được tool call để thực thi'
            );
        }

        if (!allowedToolNames.has(selectedToolCall.name)) {
            throw new CustomError(
                ErrorType.BAD_REQUEST,
                'Tool call không hợp lệ với intent của câu hỏi hiện tại'
            );
        }

        const parsedArgs = (() => {
            try {
                return selectedToolCall.argumentsText
                    ? JSON.parse(selectedToolCall.argumentsText)
                    : {};
            } catch {
                throw new CustomError(
                    ErrorType.BAD_REQUEST,
                    'Dữ liệu arguments của tool không hợp lệ'
                );
            }
        })();

        if (selectedToolCall.name === 'create_video') {
            const validArgs = createVideoArgsSchema.parse(parsedArgs);

            const normalizedArgs = {
                topic: validArgs.topic,
                style: validArgs.style ?? 'educational',
                duration: validArgs.duration ?? 60,
                language: validArgs.language ?? 'vi',
            };

            if (isQuotaEnabled()) {
                const hasVideoQuota = await quotaService.hasQuota(userId, {
                    createVideoDelta: QUOTA_COSTS.VIDEO_GENERATION,
                });

                if (!hasVideoQuota) {
                    throw new CustomError(
                        ErrorType.ToManyRequest,
                        'Bạn đã hết lượt tạo video. Vui lòng nâng cấp gói để tiếp tục.'
                    );
                }
            }

            const generationJob = await createGenerationJob({
                userId,
                type: GenerationJobType.VIDEO,
                inputPrompt: `Create video for topic: ${normalizedArgs.topic}`,
                normalizedArgs,
                resultType: 'video',
            });

            const queueJob = await enqueueVideoGenerationJob({
                generationJobId: generationJob.id,
                userId,
                topic: normalizedArgs.topic,
                style: normalizedArgs.style,
                duration: normalizedArgs.duration,
                language: normalizedArgs.language,
                conversationId: conversation.id,
                toolCallId: selectedToolCall.id,
            });

            await updateGenerationJobQueueId(
                generationJob.id,
                String(queueJob.id)
            );

            const acceptedVideoEvent = await buildChatSseEvent({
                eventType: 'tool.job.accepted',
                conversationId: conversation.id,
                generationJobId: generationJob.id,
                toolCallId: selectedToolCall.id,
                toolName: 'create_video',
                payload: {
                    status: 'PENDING',
                    progress: Number(generationJob.progress ?? 0),
                    args: normalizedArgs,
                    message: 'Yeu cau tao video da duoc tiep nhan.',
                },
            });
            await publishChatSseEvent(acceptedVideoEvent);

            if (isQuotaEnabled()) {
                await quotaService.consumeQuota({
                    userId,
                    actionType: 'VIDEO_USAGE',
                    createVideoDelta: QUOTA_COSTS.VIDEO_GENERATION,
                    referenceType: 'generation_job',
                    referenceId: generationJob.id,
                    description: `Reserve quota for video generation job ${generationJob.id}`,
                });
            }

            const toolResult = {
                accepted: true,
                type: 'video',
                jobId: generationJob.id,
                status: generationJob.status,
                nextAction: 'subscribe_sse',
            };

            await createChatMessage({
                conversationId: conversation.id,
                role: 'tool',
                type: 'tool',
                content: JSON.stringify(toolResult),
                provider: 'openrouter',
                model,
                finishReason: 'tool_calls',
                toolName: 'create_video',
                toolCallId: selectedToolCall.id,
                toolArguments: normalizedArgs,
                toolResult,
                metadata: {
                    tool: 'create_video',
                    args: normalizedArgs,
                    jobId: generationJob.id,
                    toolCallId: selectedToolCall.id,
                },
                generationJobId: generationJob.id,
            });

            const assistantMessage = await createChatMessage({
                conversationId: conversation.id,
                role: 'assistant',
                type: 'text',
                content: `Mình đã tiếp nhận yêu cầu tạo video cho chủ đề "${normalizedArgs.topic}".`,
                provider: 'openrouter',
                model,
                finishReason: 'tool_calls',
                metadata: {
                    tool: 'create_video',
                    args: normalizedArgs,
                    jobId: generationJob.id,
                    toolCallId: selectedToolCall.id,
                },
                generationJobId: generationJob.id,
            });

            await touchConversationUpdatedAt(conversation.id);

            callbacks.onToolResult({
                tool: 'create_video',
                jobId: generationJob.id,
                args: normalizedArgs,
                conversationId: conversation.id,
                toolCallId: selectedToolCall.id,
            });

            callbacks.onDone({
                conversationId: conversation.id,
                assistantMessageId: assistantMessage.messageId,
                finishReason: 'tool_calls',
            });

            return;
        }

        if (selectedToolCall.name === 'create_flashcard') {
            const validArgs = createFlashcardArgsSchema.parse(parsedArgs);

            const normalizedArgs = {
                topic: validArgs.topic,
                num_cards: validArgs.num_cards ?? 10,
                difficulty: validArgs.difficulty ?? 'medium',
                language: validArgs.language ?? 'vi',
            };

            if (isQuotaEnabled()) {
                const hasFlashcardQuota = await quotaService.hasQuota(userId, {
                    flashcardDelta: QUOTA_COSTS.FLASHCARD_GENERATION,
                });

                if (!hasFlashcardQuota) {
                    throw new CustomError(
                        ErrorType.ToManyRequest,
                        'Bạn đã hết lượt tạo flashcard. Vui lòng nâng cấp gói để tiếp tục.'
                    );
                }
            }

            const flashcardPrompt = buildFlashcardPrompt(normalizedArgs);

            const generationJob = await createGenerationJob({
                userId,
                type: GenerationJobType.FLASHCARD,
                inputPrompt: flashcardPrompt,
                normalizedArgs,
                resultType: 'flashcard_set',
            });

            const queueJob = await enqueueFlashcardGenerationJob({
                generationJobId: generationJob.id,
                userId,
                topic: normalizedArgs.topic,
                num_cards: normalizedArgs.num_cards,
                difficulty: normalizedArgs.difficulty,
                language: normalizedArgs.language,
                prompt: flashcardPrompt,
                conversationId: conversation.id,
                toolCallId: selectedToolCall.id,
            });

            await updateGenerationJobQueueId(
                generationJob.id,
                String(queueJob.id)
            );

            const acceptedFlashcardEvent = await buildChatSseEvent({
                eventType: 'tool.job.accepted',
                conversationId: conversation.id,
                generationJobId: generationJob.id,
                toolCallId: selectedToolCall.id,
                toolName: 'create_flashcard',
                payload: {
                    status: 'PENDING',
                    progress: Number(generationJob.progress ?? 0),
                    args: normalizedArgs,
                    message: 'Yeu cau tao flashcard da duoc tiep nhan.',
                },
            });
            await publishChatSseEvent(acceptedFlashcardEvent);

            if (isQuotaEnabled()) {
                await quotaService.consumeQuota({
                    userId,
                    actionType: 'FLASHCARD_USAGE',
                    flashcardDelta: QUOTA_COSTS.FLASHCARD_GENERATION,
                    referenceType: 'generation_job',
                    referenceId: generationJob.id,
                    description: `Reserve quota for flashcard generation job ${generationJob.id}`,
                });
            }

            const toolResult = {
                accepted: true,
                type: 'flashcard',
                jobId: generationJob.id,
                status: generationJob.status,
                nextAction: 'subscribe_sse',
            };

            await createChatMessage({
                conversationId: conversation.id,
                role: 'tool',
                type: 'tool',
                content: JSON.stringify(toolResult),
                provider: 'openrouter',
                model,
                finishReason: 'tool_calls',
                toolName: 'create_flashcard',
                toolCallId: selectedToolCall.id,
                toolArguments: normalizedArgs,
                toolResult,
                metadata: {
                    tool: 'create_flashcard',
                    args: normalizedArgs,
                    jobId: generationJob.id,
                    toolCallId: selectedToolCall.id,
                },
                generationJobId: generationJob.id,
            });

            const assistantMessage = await createChatMessage({
                conversationId: conversation.id,
                role: 'assistant',
                type: 'text',
                content: `Mình đã tiếp nhận yêu cầu tạo flashcard cho chủ đề "${normalizedArgs.topic}" ở mức "${normalizedArgs.difficulty}".`,
                provider: 'openrouter',
                model,
                finishReason: 'tool_calls',
                metadata: {
                    tool: 'create_flashcard',
                    args: normalizedArgs,
                    jobId: generationJob.id,
                    toolCallId: selectedToolCall.id,
                },
                generationJobId: generationJob.id,
            });

            await touchConversationUpdatedAt(conversation.id);

            callbacks.onToolResult({
                tool: 'create_flashcard',
                jobId: generationJob.id,
                args: normalizedArgs,
                conversationId: conversation.id,
                toolCallId: selectedToolCall.id,
            });

            callbacks.onDone({
                conversationId: conversation.id,
                assistantMessageId: assistantMessage.messageId,
                finishReason: 'tool_calls',
            });

            return;
        }
    }

    const assistantMessage = await createChatMessage({
        conversationId: conversation.id,
        role: 'assistant',
        type: 'text',
        content: assistantContent,
        provider: 'openrouter',
        model,
        finishReason,
    });

    if (isQuotaEnabled()) {
        await quotaService.consumeQuota({
            userId,
            actionType: 'CHAT_USAGE',
            chatMessageDelta: QUOTA_COSTS.CHAT_MESSAGE,
            referenceType: 'chat_message',
            referenceId: assistantMessage.messageId,
            description: 'Consume chat quota for successful text response',
        });
    }

    await touchConversationUpdatedAt(conversation.id);

    callbacks.onDone({
        conversationId: conversation.id,
        assistantMessageId: assistantMessage.messageId,
        finishReason,
    });
};

export default {
    listConversations,
    listMessages,
    updateLike,
    streamTextToText,
};

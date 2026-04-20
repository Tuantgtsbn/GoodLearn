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
import { uploadBuffer, getPublicUrl } from '@src/helpers/upload';
import { VIDEO_QUEUE_NAME, VideoQueueJobData } from '@src/config/queue';
import quotaService from '@src/services/quota.service';
import {
    buildChatSseEvent,
    publishChatSseEvent,
} from '@src/services/chatSseEventBus.service';
import { fal } from '@fal-ai/client';
import { Prisma } from '@prisma/client';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

type SceneDefinition = {
    scene_id: number;
    visual: string;
    motion: string;
    camera: string;
    narration: string;
    duration: number;
};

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
    payload: VideoQueueJobData
) => {
    return {
        ...baseMetadata,
        tool: 'create_video',
        jobId: payload.generationJobId,
        conversationId: payload.conversationId,
        toolCallId: payload.toolCallId,
        timelineVersion: 1,
        currentStage,
        timeline,
    };
};

const appendTimelineToToolMessage = async (
    payload: VideoQueueJobData,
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
        toolName: 'create_video',
        payload: {
            status: stage.status,
            progress: stage.progress,
            timelineVersion: 1,
            stage,
        },
    });

    await publishChatSseEvent(stageEvent);
};

const publishVideoProgressEvent = async (
    payload: VideoQueueJobData,
    progress: number,
    status:
        | 'PENDING'
        | 'IN_PROGRESS'
        | 'COMPLETED'
        | 'FAILED'
        | 'CANCELED' = 'IN_PROGRESS',
    message: string | null = null
) => {
    const event = await buildChatSseEvent({
        eventType: 'tool.job.progress',
        conversationId: payload.conversationId,
        generationJobId: payload.generationJobId,
        toolCallId: payload.toolCallId,
        toolName: 'create_video',
        payload: {
            status,
            progress,
            message,
            etaSeconds: null,
        },
    });

    await publishChatSseEvent(event);
};

const SCENE_SYSTEM_PROMPT = `You are a professional short-form video director.
Return STRICT JSON only.

Rules:
- Generate maximum 2 scenes.
- Each scene visual loop duration must be 3-6 seconds.
- Each scene has one narration paragraph matching the mood and era above.- Each scene has one narration paragraph matching the mood and era above.
- Visual/motion/camera must be loop-friendly.
- Narration needs to be long, like a paragraph, a minimum of 50 words and a maximum of 1000 words.
- Allowed style: educational, storytelling, funny. Style should be consistent across all scenes, and must match the input style.
- If user don't specify style, you can choose any style you think is best for the topic, but it need to be in included in allowed style
Output format:
{
  "scenes": [
    {
      "scene_id": 1,
      "visual": "...",
      "motion": "...",
      "camera": "...",
      "narration": "...",
      "duration": 5,
      "style": "..."
    }
  ]
}`;

const parseScenePlanFromText = (rawText: string): SceneDefinition[] => {
    const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenced?.[1] ?? rawText;

    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    const jsonText =
        firstBrace >= 0 && lastBrace > firstBrace
            ? candidate.slice(firstBrace, lastBrace + 1)
            : candidate;

    const parsed = JSON.parse(jsonText) as {
        scenes?: Array<Partial<SceneDefinition>>;
    };

    if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
        throw new Error('Scene plan JSON không có trường scenes hợp lệ');
    }

    const normalized = parsed.scenes
        .slice(0, 2)
        .map((scene, index) => {
            const durationNum = Number(scene.duration ?? 5);
            return {
                scene_id: Number(scene.scene_id ?? index + 1),
                visual: String(scene.visual ?? '').trim(),
                motion: String(scene.motion ?? '').trim(),
                camera: String(scene.camera ?? '').trim(),
                narration: String(scene.narration ?? '').trim(),
                duration: Number.isFinite(durationNum)
                    ? Math.min(6, Math.max(3, Math.round(durationNum)))
                    : 5,
            };
        })
        .filter(
            (scene) =>
                scene.visual.length > 0 &&
                scene.motion.length > 0 &&
                scene.camera.length > 0 &&
                scene.narration.length > 0
        );

    if (normalized.length === 0) {
        throw new Error('Không tạo được scene hợp lệ từ OpenRouter');
    }

    return normalized;
};

const runCommand = async (
    command: string,
    args: string[],
    cwd?: string
): Promise<string> => {
    return new Promise((resolve, reject) => {
        const child = spawn(command, args, {
            cwd,
            stdio: ['ignore', 'pipe', 'pipe'],
        });

        let stdout = '';
        let stderr = '';

        child.stdout.on('data', (chunk: Buffer) => {
            stdout += chunk.toString();
        });

        child.stderr.on('data', (chunk: Buffer) => {
            stderr += chunk.toString();
        });

        child.on('error', (error) => {
            reject(error);
        });

        child.on('close', (code) => {
            if (code === 0) {
                resolve(stdout.trim());
                return;
            }

            reject(
                new Error(
                    `${command} exited with code ${code}. ${stderr || stdout}`
                )
            );
        });
    });
};

const getMediaDurationSeconds = async (filePath: string): Promise<number> => {
    const output = await runCommand('ffprobe', [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        filePath,
    ]);

    const duration = Number(output);
    if (!Number.isFinite(duration) || duration <= 0) {
        throw new Error(`Không đọc được duration hợp lệ cho file: ${filePath}`);
    }

    return duration;
};

const downloadFile = async (url: string, destinationPath: string) => {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(
            `Không tải được media từ URL (${response.status} ${response.statusText})`
        );
    }

    const arrayBuffer = await response.arrayBuffer();
    await fs.writeFile(destinationPath, Buffer.from(arrayBuffer));
};

const buildScenePrompt = (payload: VideoQueueJobData) => {
    return `USER TOPIC: ${payload.topic}
STYLE: ${payload.style}
LANGUAGE: ${payload.language}
TARGET OVERALL VIDEO DURATION: approximately ${payload.duration} seconds
No subtitles, no watermark, clean, loop-friendly animation, no 

Create scene plan now.`;
};

const generateScenesByOpenRouter = async (
    payload: VideoQueueJobData
): Promise<SceneDefinition[]> => {
    const openRouterApiKey = process.env.OPENROUTER_API_KEY;
    if (!openRouterApiKey) {
        throw new Error('Thiếu OPENROUTER_API_KEY cho bước tạo scene script');
    }

    const model =
        process.env.OPENROUTER_VIDEO_SCRIPT_MODEL ||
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
            'X-Title': 'GoodLearn Video Worker',
        },
        body: JSON.stringify({
            model,
            messages: [
                { role: 'system', content: SCENE_SYSTEM_PROMPT },
                { role: 'user', content: buildScenePrompt(payload) },
            ],
            reasoning: {
                enabled: true,
            },
            temperature: 0.2,
            provider: {
                sort: {
                    by: 'throughput',
                    partition: 'none',
                },
            },
        }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            `OpenRouter scene generation lỗi: ${errorText || response.statusText}`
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
        throw new Error('OpenRouter không trả về nội dung scene plan');
    }

    return parseScenePlanFromText(contentText);
};

const generateSceneVideoByFal = async (
    scene: SceneDefinition,
    payload: VideoQueueJobData,
    outputPath: string
) => {
    const falApiKey = process.env.FAL_USER_API_KEY;
    if (!falApiKey) {
        throw new Error('Thiếu FAL_USER_API_KEY cho bước tạo scene video');
    }

    fal.config({
        credentials: falApiKey,
    });

    const modelEndpoint =
        process.env.FAL_VIDEO_MODEL ||
        process.env.FAL_DEFAULT_MODEL ||
        'fal-ai/kling-video/v2.5-turbo/pro/text-to-video';

    const prompt = [
        `Visual: ${scene.visual}`,
        `Motion loop: ${scene.motion}`,
        `Camera: ${scene.camera}`,
        `Style: ${payload.style}`,
        'No subtitles, no watermark, clean educational visual. If have text in screen, it must all be displayed on the screen, it should be minimal and correctly spelled',
    ].join('\n');

    const result = await fal.subscribe(modelEndpoint, {
        input: {
            prompt,
            duration: scene.duration ? (scene.duration < 6 ? 6 : 10) : 10,
            generate_audio: false,
            aspect_ratio: '16:9',
            negative_prompt:
                'blur, distort, low quality, watermark, text artifacts',
        },
        logs: true,
    });

    const videoUrl =
        (result as any)?.data?.video?.url ||
        (result as any)?.data?.videos?.[0]?.url ||
        (result as any)?.video?.url ||
        (result as any)?.videos?.[0]?.url;

    if (!videoUrl || typeof videoUrl !== 'string') {
        throw new Error('Fal không trả về URL video hợp lệ');
    }

    await downloadFile(videoUrl, outputPath);
};

const generateSceneAudioByTts = async (
    scene: SceneDefinition,
    outputPath: string
) => {
    const ttsBaseUrl =
        process.env.VIENEU_TTS_BASE_URL ||
        process.env.TTS_BASE_URL ||
        'http://127.0.0.1:8001';

    const body: { text: string; voice_id?: string } = {
        text: scene.narration,
    };

    const voiceId = process.env.TTS_VOICE_ID;
    if (voiceId) {
        body.voice_id = voiceId;
    }

    const response = await fetch(`${ttsBaseUrl}/stream`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            `TTS lỗi (${response.status}): ${errorText || response.statusText}`
        );
    }

    const wavBuffer = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(outputPath, wavBuffer);
};

const composeFinalSceneClip = async (
    sceneVideoPath: string,
    sceneAudioPath: string,
    sceneFinalPath: string,
    fallbackDuration: number
) => {
    let targetDuration = fallbackDuration;
    try {
        const audioDuration = await getMediaDurationSeconds(sceneAudioPath);
        if (audioDuration > 0) {
            targetDuration = audioDuration;
        }
    } catch {
        targetDuration = Math.max(3, fallbackDuration);
    }

    await runCommand('ffmpeg', [
        '-y',
        '-stream_loop',
        '-1',
        '-i',
        sceneVideoPath,
        '-i',
        sceneAudioPath,
        '-t',
        targetDuration.toFixed(3),
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '23',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-ar',
        '44100',
        '-shortest',
        '-movflags',
        '+faststart',
        sceneFinalPath,
    ]);

    return targetDuration;
};

const concatSceneClips = async (
    sceneFinalPaths: string[],
    outputPath: string
) => {
    const concatListPath = path.join(
        path.dirname(outputPath),
        'concat-list.txt'
    );
    const content = sceneFinalPaths
        .map((scenePath) => `file '${path.basename(scenePath)}'`)
        .join('\n');

    await fs.writeFile(concatListPath, content, 'utf8');

    await runCommand(
        'ffmpeg',
        [
            '-y',
            '-f',
            'concat',
            '-safe',
            '0',
            '-i',
            path.basename(concatListPath),
            '-c:v',
            'libx264',
            '-preset',
            'veryfast',
            '-crf',
            '23',
            '-pix_fmt',
            'yuv420p',
            '-c:a',
            'aac',
            '-b:a',
            '192k',
            '-ar',
            '44100',
            '-movflags',
            '+faststart',
            outputPath,
        ],
        path.dirname(outputPath)
    );
};

const updateGenerationProgress = async (
    payload: VideoQueueJobData,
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

    await publishVideoProgressEvent(
        payload,
        progress,
        extraData?.status ?? 'IN_PROGRESS',
        null
    );
};

const worker = new Worker<VideoQueueJobData>(
    VIDEO_QUEUE_NAME,
    async (job) => {
        if (job.name !== 'generate-video') {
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

        await updateGenerationProgress(
            payload,
            payload.generationJobId,
            10,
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
            progress: 10,
            message: 'Worker da nhan job va bat dau xu ly pipeline video.',
        });

        const workspaceTmpDir = await fs.mkdtemp(
            path.join(os.tmpdir(), 'goodlearn-video-worker-')
        );

        try {
            // 1) Generate scene script from OpenRouter
            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'scene_script_generating',
                title: 'Generate scene script',
                status: 'IN_PROGRESS',
                progress: 15,
                message: 'Dang tao scene script tu OpenRouter.',
            });
            const scenes = await generateScenesByOpenRouter(payload);
            await updateGenerationProgress(
                payload,
                payload.generationJobId,
                20,
                job
            );
            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'scene_script_completed',
                title: 'Scene script ready',
                status: 'COMPLETED',
                progress: 20,
                message: `Da tao ${scenes.length} scene loopable cho video.`,
            });

            // 2) Generate scene videos from fal + 3) Generate scene audio from TTS
            const sceneFinalPaths: string[] = [];
            let totalDuration = 0;

            for (const [index, scene] of scenes.entries()) {
                const sceneIndex = index + 1;
                const rawVideoPath = path.join(
                    workspaceTmpDir,
                    `scene-${sceneIndex}-raw.mp4`
                );
                const rawAudioPath = path.join(
                    workspaceTmpDir,
                    `scene-${sceneIndex}-tts.wav`
                );
                const finalScenePath = path.join(
                    workspaceTmpDir,
                    `scene-${sceneIndex}-final.mp4`
                );

                await appendTimelineToToolMessage(
                    payload,
                    baseMetadata,
                    timeline,
                    {
                        stageId: `scene_${sceneIndex}_video_generating`,
                        title: `Generate scene ${sceneIndex} video`,
                        status: 'IN_PROGRESS',
                        progress:
                            20 + Math.floor((sceneIndex / scenes.length) * 15),
                        message: `Dang tao video cho scene ${sceneIndex}/${scenes.length} bang fal.`,
                    }
                );

                await generateSceneVideoByFal(scene, payload, rawVideoPath);

                const progressAfterFal =
                    20 + Math.floor((sceneIndex / scenes.length) * 30);
                await updateGenerationProgress(
                    payload,
                    payload.generationJobId,
                    progressAfterFal,
                    job
                );
                await appendTimelineToToolMessage(
                    payload,
                    baseMetadata,
                    timeline,
                    {
                        stageId: `scene_${sceneIndex}_video_completed`,
                        title: `Scene ${sceneIndex} video ready`,
                        status: 'COMPLETED',
                        progress: progressAfterFal,
                        message: `Da tao xong video scene ${sceneIndex}.`,
                    }
                );

                await appendTimelineToToolMessage(
                    payload,
                    baseMetadata,
                    timeline,
                    {
                        stageId: `scene_${sceneIndex}_tts_generating`,
                        title: `Generate scene ${sceneIndex} narration`,
                        status: 'IN_PROGRESS',
                        progress:
                            45 + Math.floor((sceneIndex / scenes.length) * 10),
                        message: `Dang tao narration TTS cho scene ${sceneIndex}.`,
                    }
                );

                await generateSceneAudioByTts(scene, rawAudioPath);

                const progressAfterTts =
                    50 + Math.floor((sceneIndex / scenes.length) * 20);
                await updateGenerationProgress(
                    payload,
                    payload.generationJobId,
                    progressAfterTts,
                    job
                );
                await appendTimelineToToolMessage(
                    payload,
                    baseMetadata,
                    timeline,
                    {
                        stageId: `scene_${sceneIndex}_tts_completed`,
                        title: `Scene ${sceneIndex} narration ready`,
                        status: 'COMPLETED',
                        progress: progressAfterTts,
                        message: `Da tao xong audio TTS scene ${sceneIndex}.`,
                    }
                );

                // 4) Loop scene video to narration length and merge audio at scene start
                await appendTimelineToToolMessage(
                    payload,
                    baseMetadata,
                    timeline,
                    {
                        stageId: `scene_${sceneIndex}_compose_in_progress`,
                        title: `Compose scene ${sceneIndex}`,
                        status: 'IN_PROGRESS',
                        progress:
                            65 + Math.floor((sceneIndex / scenes.length) * 15),
                        message: `Dang loop video va tron audio cho scene ${sceneIndex}.`,
                    }
                );

                const sceneDuration = await composeFinalSceneClip(
                    rawVideoPath,
                    rawAudioPath,
                    finalScenePath,
                    scene.duration
                );

                totalDuration += sceneDuration;
                sceneFinalPaths.push(finalScenePath);
                await appendTimelineToToolMessage(
                    payload,
                    baseMetadata,
                    timeline,
                    {
                        stageId: `scene_${sceneIndex}_compose_completed`,
                        title: `Scene ${sceneIndex} composed`,
                        status: 'COMPLETED',
                        progress: 80,
                        message: `Da compose xong scene ${sceneIndex} (${sceneDuration.toFixed(1)}s).`,
                    }
                );
            }

            const finalOutputPath = path.join(
                workspaceTmpDir,
                `video-${payload.generationJobId}.mp4`
            );

            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'concat_scenes_in_progress',
                title: 'Concat final video',
                status: 'IN_PROGRESS',
                progress: 85,
                message: 'Dang noi cac scene da compose thanh video cuoi.',
            });
            await concatSceneClips(sceneFinalPaths, finalOutputPath);
            await updateGenerationProgress(
                payload,
                payload.generationJobId,
                90,
                job
            );
            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'concat_scenes_completed',
                title: 'Final video ready',
                status: 'COMPLETED',
                progress: 90,
                message: 'Da tao xong file video tong hop.',
            });

            // 5) Upload to MinIO and persist File/Video + GenerationJob
            const finalBuffer = await fs.readFile(finalOutputPath);
            const finalStat = await fs.stat(finalOutputPath);

            const bucketName = process.env.BUCKET_NAME || 'goodlearn';
            const fileBaseName = `video-${payload.generationJobId}.mp4`;
            const storageKey = `videos/${payload.userId}/${payload.generationJobId}/${fileBaseName}`;

            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'upload_in_progress',
                title: 'Upload video',
                status: 'IN_PROGRESS',
                progress: 92,
                message: 'Dang upload video len MinIO.',
            });
            await uploadBuffer(finalBuffer, storageKey, 'video/mp4', true);
            const publicUrl = getPublicUrl(storageKey);

            await updateGenerationProgress(
                payload,
                payload.generationJobId,
                95,
                job
            );
            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'upload_completed',
                title: 'Upload completed',
                status: 'COMPLETED',
                progress: 95,
                message: 'Da upload video len MinIO thanh cong.',
            });

            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'persist_in_progress',
                title: 'Persist database records',
                status: 'IN_PROGRESS',
                progress: 97,
                message: 'Dang luu File, Video va cap nhat GenerationJob.',
            });

            let createdVideoId: string | null = null;
            await prisma.$transaction(async (tx) => {
                const file = await tx.file.create({
                    data: {
                        ownerId: payload.userId,
                        bucketName,
                        storageKey,
                        originalFileName: fileBaseName,
                        storedFileName: fileBaseName,
                        fileExtension: 'mp4',
                        fileType: 'video',
                        mimeType: 'video/mp4',
                        sizeBytes: Number(finalStat.size),
                        storageUrl: storageKey,
                        visibility: 'public',
                        status: 'completed',
                    },
                });

                const video = await tx.video.create({
                    data: {
                        userId: payload.userId,
                        videoFileId: file.id,
                        title:
                            payload.topic.length > 255
                                ? `${payload.topic.slice(0, 252)}...`
                                : payload.topic,
                        description: `AI generated video for topic: ${payload.topic}`,
                        subject: payload.topic,
                        aiModel: `${
                            process.env.OPENROUTER_VIDEO_SCRIPT_MODEL ||
                            process.env.OPENROUTER_DEFAULT_MODEL ||
                            'openai/gpt-4o-mini'
                        } + ${
                            process.env.FAL_VIDEO_MODEL ||
                            'fal-ai/kling-video/v3/pro/text-to-video'
                        }`,
                        generationStatus: 'COMPLETED',
                        videoUrl: publicUrl,
                        duration: Math.ceil(totalDuration),
                        fileSize: Number(finalStat.size),
                        scriptContent: JSON.stringify({ scenes }),
                        transcript: scenes
                            .map((scene) => scene.narration)
                            .join('\n\n'),
                        isPublic: false,
                        isFeatured: false,
                    },
                });

                await tx.generationJob.update({
                    where: { id: payload.generationJobId },
                    data: {
                        status: 'COMPLETED',
                        progress: 100,
                        resultType: 'video',
                        resultId: video.id,
                        finishedAt: new Date(),
                        errorMessage: null,
                    },
                });

                createdVideoId = video.id;
            });

            await job.updateProgress(100);
            await appendTimelineToToolMessage(payload, baseMetadata, timeline, {
                stageId: 'job_completed',
                title: 'Video generation completed',
                status: 'COMPLETED',
                progress: 100,
                message: 'Pipeline tao video da hoan tat thanh cong.',
            });

            if (createdVideoId) {
                const completedEvent = await buildChatSseEvent({
                    eventType: 'tool.job.completed',
                    conversationId: payload.conversationId,
                    generationJobId: payload.generationJobId,
                    toolCallId: payload.toolCallId,
                    toolName: 'create_video',
                    payload: {
                        status: 'COMPLETED',
                        progress: 100,
                        resultType: 'video',
                        resultId: createdVideoId,
                        resultUrl: publicUrl,
                        summary: 'Video tao thanh cong.',
                    },
                });

                await publishChatSseEvent(completedEvent);
            }

            return {
                generationJobId: payload.generationJobId,
                status: 'COMPLETED',
            };
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : 'Pipeline tao video that bai';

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
                title: 'Video generation failed',
                status: 'FAILED',
                progress: 100,
                message,
            });

            const failedEvent = await buildChatSseEvent({
                eventType: 'tool.job.failed',
                conversationId: payload.conversationId,
                generationJobId: payload.generationJobId,
                toolCallId: payload.toolCallId,
                toolName: 'create_video',
                payload: {
                    status: 'FAILED',
                    progress: 100,
                    error: {
                        code: 'VIDEO_GENERATION_FAILED',
                        message,
                        retriable: false,
                    },
                },
            });

            await publishChatSseEvent(failedEvent);

            throw error;
        } finally {
            await fs.rm(workspaceTmpDir, { recursive: true, force: true });
        }
    },
    {
        connection: redis,
        concurrency: 2,
    }
);

worker.on('completed', (job) => {
    console.log(`[video-worker] Job ${job.id} done`);
});

worker.on('failed', async (job, err) => {
    console.error(`[video-worker] Job ${job?.id} failed`, err);

    const payload = job?.data as VideoQueueJobData | undefined;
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
            actionType: 'VIDEO_USAGE',
            createVideoDelta: -QUOTA_COSTS.VIDEO_GENERATION,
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
            createVideoDelta: QUOTA_COSTS.VIDEO_GENERATION,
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
        createVideoDelta: QUOTA_COSTS.VIDEO_GENERATION,
        referenceType: 'generation_job',
        referenceId: generationJobId,
        description: `Refund quota for failed video generation job ${generationJobId}`,
    });
});

worker.on('error', (err) => {
    console.error('Worker error:', err);
});

async function shutdown() {
    console.log('[video-worker] shutting down...');
    await worker.close();
    await redis.quit();
    await prisma.$disconnect();
    process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

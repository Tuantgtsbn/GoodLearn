import { Request, Response } from 'express';
import { SuccessResponse } from '@src/core/ApiResponse';
import {
    ChatConversationParamsDataDto,
    ChatMessageParamsDataDto,
    ChatStreamRequestDataDto,
    ListChatConversationQueryDataDto,
    ListChatMessageQueryDataDto,
    UpdateChatMessageLikeDataDto,
} from '@src/dtos/chat.dto';
import chatService from '@src/services/chat.service';
import {
    buildChatSseEvent,
    createChatSseSubscriber,
    getConversationSseChannel,
} from '@src/services/chatSseEventBus.service';
import { isChatSseEvent } from '../types/chat-sse-events';

const listConversations = async (req: Request, res: Response) => {
    const query = req.query as unknown as ListChatConversationQueryDataDto;
    const user = req.user!;

    const result = await chatService.listConversations(query, user.id);

    return new SuccessResponse(
        result.data,
        'Lấy danh sách cuộc hội thoại thành công',
        result.metadata
    ).send(res);
};

const listMessages = async (req: Request, res: Response) => {
    const { conversationId } = req.params as ChatConversationParamsDataDto;
    const query = req.query as unknown as ListChatMessageQueryDataDto;
    const user = req.user!;

    const result = await chatService.listMessages(
        conversationId,
        query,
        user.id
    );

    return new SuccessResponse(
        result.data,
        'Lấy danh sách tin nhắn thành công',
        result.metadata
    ).send(res);
};

const updateLike = async (req: Request, res: Response) => {
    const { messageId } = req.params as ChatMessageParamsDataDto;
    const body = req.body as UpdateChatMessageLikeDataDto;
    const user = req.user!;

    const result = await chatService.updateLike(messageId, body.like, user.id);

    return new SuccessResponse(
        result,
        'Cập nhật trạng thái like thành công'
    ).send(res);
};

const stream = async (req: Request, res: Response) => {
    const body = req.body as ChatStreamRequestDataDto;
    const user = req.user!;

    const abortController = new AbortController();
    req.on('close', () => {
        abortController.abort();
    });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const sendEvent = (payload: unknown) => {
        if (!res.writableEnded) {
            res.write(`data: ${JSON.stringify(payload)}\n\n`);
        }
    };

    sendEvent({ type: 'connected' });

    try {
        await chatService.streamTextToText(
            body,
            user.id,
            {
                onToken: (token: string) => {
                    sendEvent({ type: 'token', token });
                },
                onToolResult: (payload) => {
                    sendEvent({
                        type: 'tool_result',
                        ...payload,
                    });
                },
                onDone: ({
                    conversationId,
                    assistantMessageId,
                    finishReason,
                }) => {
                    sendEvent({
                        type: 'done',
                        conversationId,
                        assistantMessageId,
                        finishReason,
                    });

                    if (!res.writableEnded) {
                        res.end();
                    }
                },
            },
            abortController.signal
        );
    } catch (error) {
        // Kiểm tra xem lỗi là do abort signal
        const isAbortError =
            error instanceof Error &&
            (error.name === 'AbortError' ||
                error.message.includes('aborted') ||
                error.message.includes('signal'));
        const isAborted = abortController.signal.aborted;

        if (isAbortError || isAborted) {
            // Log để biết lý do abort
            if (error instanceof Error) {
                console.log(
                    `[Chat Stream] Abort: ${error.name} - ${error.message}`
                );
            } else {
                console.log('[Chat Stream] Abort: Unknown reason');
            }

            // Im lặng kết thúc nếu kết nối bị ngắt
            if (!res.writableEnded) {
                res.end();
            }
            return;
        }

        console.error('[Chat Stream Error]:', error);

        let message = 'Không thể xử lý chat stream';
        if (error instanceof Error) {
            message = error.message;
        }

        sendEvent({ type: 'error', message });
        if (!res.writableEnded) {
            res.end();
        }
    }
};

const streamConversationEvents = async (req: Request, res: Response) => {
    const { conversationId } = req.params as ChatConversationParamsDataDto;
    const user = req.user!;

    const snapshotResult = await chatService.listMessages(
        conversationId,
        {
            page: '1',
            limit: '100',
            sortOrder: 'desc',
            includeToolMessages: true,
        },
        user.id
    );

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const sendEvent = (payload: unknown) => {
        if (!res.writableEnded) {
            res.write(`data: ${JSON.stringify(payload)}\n\n`);
        }
    };

    const snapshotByJobId = new Map<
        string,
        (typeof snapshotResult.data)[number]
    >();
    for (const message of snapshotResult.data) {
        if (!message.generationJobId) {
            continue;
        }

        if (!snapshotByJobId.has(message.generationJobId)) {
            snapshotByJobId.set(message.generationJobId, message);
        }
    }

    for (const message of snapshotByJobId.values()) {
        if (!message.generationJobId || !message.generationJob) {
            continue;
        }

        const metadataRecord =
            typeof message.metadata === 'object' &&
            message.metadata !== null &&
            !Array.isArray(message.metadata)
                ? (message.metadata as Record<string, unknown>)
                : {};

        const toolFromMetadata = metadataRecord.tool;
        const toolName =
            (message.toolName === 'create_video' ||
            message.toolName === 'create_flashcard'
                ? message.toolName
                : toolFromMetadata === 'create_video' ||
                    toolFromMetadata === 'create_flashcard'
                  ? toolFromMetadata
                  : null) ?? null;

        const toolCallFromMetadata = metadataRecord.toolCallId;
        const toolCallId =
            typeof message.toolCallId === 'string' &&
            message.toolCallId.length > 0
                ? message.toolCallId
                : typeof toolCallFromMetadata === 'string' &&
                    toolCallFromMetadata.length > 0
                  ? toolCallFromMetadata
                  : null;

        if (!toolName || !toolCallId) {
            continue;
        }

        const timelineRaw = metadataRecord.timeline;
        const timeline = Array.isArray(timelineRaw)
            ? (timelineRaw as Array<Record<string, unknown>>)
                  .map((item) => ({
                      stageId: String(item.stageId ?? ''),
                      title: String(item.title ?? ''),
                      status: String(item.status ?? 'IN_PROGRESS') as
                          | 'IN_PROGRESS'
                          | 'COMPLETED'
                          | 'FAILED',
                      progress: Number(item.progress ?? 0),
                      message: String(item.message ?? ''),
                      at: String(item.at ?? new Date().toISOString()),
                  }))
                  .filter((item) => item.stageId.length > 0)
            : [];

        const snapshotEvent = await buildChatSseEvent({
            eventType: 'conversation.snapshot',
            conversationId,
            generationJobId: message.generationJobId,
            toolCallId,
            toolName,
            payload: {
                status: message.generationJob.status,
                progress: Number(message.generationJob.progress ?? 0),
                timelineVersion: Number(metadataRecord.timelineVersion ?? 1),
                timeline,
                resultType:
                    (message.generationJob.resultType as
                        | 'video'
                        | 'flashcard_set'
                        | null) ?? null,
                resultId: message.generationJob.resultId ?? null,
                resultUrl:
                    typeof metadataRecord.resultUrl === 'string'
                        ? metadataRecord.resultUrl
                        : typeof metadataRecord.videoUrl === 'string'
                          ? metadataRecord.videoUrl
                          : typeof message.attachmentUrl === 'string'
                            ? message.attachmentUrl
                            : null,
                errorMessage: message.generationJob.errorMessage ?? null,
            },
        });

        sendEvent(snapshotEvent);
    }

    const subscriber = createChatSseSubscriber();
    const channel = getConversationSseChannel(conversationId);

    const heartbeatTimer = setInterval(() => {
        if (!res.writableEnded) {
            res.write(': heartbeat\n\n');
        }
    }, 15000);

    const handleMessage = (_channel: string, serialized: string) => {
        if (_channel !== channel) {
            return;
        }

        try {
            const parsed = JSON.parse(serialized) as unknown;
            if (!isChatSseEvent(parsed)) {
                return;
            }

            sendEvent(parsed);
        } catch {
            // Ignore malformed event payload
        }
    };

    subscriber.on('message', handleMessage);
    await subscriber.subscribe(channel);

    req.on('close', async () => {
        clearInterval(heartbeatTimer);
        subscriber.off('message', handleMessage);

        try {
            await subscriber.unsubscribe(channel);
            await subscriber.quit();
        } catch {
            // Ignore cleanup errors
        }

        if (!res.writableEnded) {
            res.end();
        }
    });
};

export default {
    listConversations,
    listMessages,
    updateLike,
    stream,
    streamConversationEvents,
};

import redis from '@src/config/redis';
import { ulid } from 'ulid';
import {
    CHAT_SSE_SCHEMA_VERSION,
    type ChatSseEventType,
    type ChatSseEnvelope,
    type ToolName,
} from '@src/types/chat-sse-events';

const CHAT_SSE_CONVERSATION_CHANNEL_PREFIX = 'chat:sse:conversation:';
const CHAT_SSE_SEQUENCE_KEY_PREFIX = 'chat:sse:sequence:';
const CHAT_SSE_SEQUENCE_TTL_SECONDS = 60 * 60 * 24;

export const getConversationSseChannel = (conversationId: string) => {
    return `${CHAT_SSE_CONVERSATION_CHANNEL_PREFIX}${conversationId}`;
};

const nextJobSequence = async (generationJobId: string) => {
    const sequenceKey = `${CHAT_SSE_SEQUENCE_KEY_PREFIX}${generationJobId}`;
    const sequence = await redis.incr(sequenceKey);

    if (sequence === 1) {
        await redis.expire(sequenceKey, CHAT_SSE_SEQUENCE_TTL_SECONDS);
    }

    return sequence;
};

type BuildChatSseEventInput<
    TType extends ChatSseEventType,
    TPayload extends object,
> = {
    eventType: TType;
    conversationId: string;
    generationJobId: string;
    toolCallId: string;
    toolName: ToolName;
    payload: TPayload;
};

export const buildChatSseEvent = async <
    TType extends ChatSseEventType,
    TPayload extends object,
>(
    input: BuildChatSseEventInput<TType, TPayload>
): Promise<ChatSseEnvelope<TType, TPayload>> => {
    const sequence = await nextJobSequence(input.generationJobId);

    return {
        schemaVersion: CHAT_SSE_SCHEMA_VERSION,
        eventId: ulid(),
        eventType: input.eventType,
        emittedAt: new Date().toISOString(),
        conversationId: input.conversationId,
        generationJobId: input.generationJobId,
        toolCallId: input.toolCallId,
        toolName: input.toolName,
        sequence,
        payload: input.payload,
    };
};

export const publishChatSseEvent = async (
    event: ChatSseEnvelope<ChatSseEventType, object>
) => {
    const channel = getConversationSseChannel(event.conversationId);
    const serialized = JSON.stringify(event);

    await redis.publish(channel, serialized);
};

export const createChatSseSubscriber = () => {
    return redis.duplicate();
};

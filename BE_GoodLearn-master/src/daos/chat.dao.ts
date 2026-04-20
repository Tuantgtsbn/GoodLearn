import prisma from '@src/config/prisma';
import {
    ListChatConversationQueryDataDto,
    ListChatMessageQueryDataDto,
} from '@src/dtos/chat.dto';
import { GenerationJobType, Prisma } from '@prisma/client';

const toPrismaNullableJsonInput = (
    value: unknown
): Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput => {
    if (value === null) {
        return Prisma.JsonNull;
    }

    return value as Prisma.InputJsonValue;
};

export const createChatConversation = async (
    userId: string,
    title?: string
) => {
    return prisma.chatConversation.create({
        data: {
            userId,
            title: title ?? null,
        },
    });
};

export const findChatConversationById = async (conversationId: string) => {
    return prisma.chatConversation.findUnique({
        where: { id: conversationId },
    });
};

export const listChatConversationsWithPagination = async (
    userId: string,
    query: ListChatConversationQueryDataDto
) => {
    const where = {
        userId,
        ...(query.search
            ? {
                  OR: [
                      {
                          title: {
                              contains: query.search,
                              mode: 'insensitive' as const,
                          },
                      },
                      {
                          subject: {
                              contains: query.search,
                              mode: 'insensitive' as const,
                          },
                      },
                  ],
              }
            : {}),
    };

    const page = Number(query.page);
    const limit = Number(query.limit);
    const skip = (page - 1) * limit;

    const [data, totalItems] = await Promise.all([
        prisma.chatConversation.findMany({
            where,
            orderBy: {
                [query.sortBy]: query.sortOrder,
            } as any,
            skip,
            take: limit,
            include: {
                _count: {
                    select: {
                        messages: true,
                    },
                },
            },
        }),
        prisma.chatConversation.count({ where }),
    ]);

    const totalPages = Math.ceil(totalItems / limit) || 1;

    return {
        data,
        metadata: {
            page,
            limit,
            totalItems,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1,
        },
    };
};

type CreateChatMessageInput = {
    conversationId: string;
    role: string;
    type: string;
    content: string;
    provider?: string | null;
    model?: string | null;
    finishReason?: string | null;
    toolName?: string | null;
    toolCallId?: string | null;
    toolArguments?: unknown;
    toolResult?: unknown;
    metadata?: unknown;
    generationJobId?: string | null;
    like?: boolean | null;
};

export const createChatMessage = async (data: CreateChatMessageInput) => {
    const jsonFields = {
        ...(data.toolArguments !== undefined
            ? { toolArguments: toPrismaNullableJsonInput(data.toolArguments) }
            : {}),
        ...(data.toolResult !== undefined
            ? { toolResult: toPrismaNullableJsonInput(data.toolResult) }
            : {}),
        ...(data.metadata !== undefined
            ? { metadata: toPrismaNullableJsonInput(data.metadata) }
            : {}),
    };

    return prisma.chatMessage.create({
        data: {
            conversationId: data.conversationId,
            role: data.role,
            type: data.type,
            content: data.content,
            provider: data.provider ?? null,
            model: data.model ?? null,
            finishReason: data.finishReason ?? null,
            toolName: data.toolName ?? null,
            toolCallId: data.toolCallId ?? null,
            ...jsonFields,
            generationJobId: data.generationJobId ?? null,
            like: data.like ?? null,
        },
    });
};

export const touchConversationUpdatedAt = async (conversationId: string) => {
    return prisma.chatConversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
    });
};

export const listChatMessagesWithPagination = async (
    conversationId: string,
    query: ListChatMessageQueryDataDto
) => {
    const page = Number(query.page);
    const limit = Number(query.limit);
    const skip = (page - 1) * limit;
    const where: Prisma.ChatMessageWhereInput = {
        conversationId,
        ...(query.includeToolMessages ? {} : { role: { not: 'tool' } }),
    };

    const [data, totalItems] = await Promise.all([
        prisma.chatMessage.findMany({
            where,
            orderBy: {
                createdAt: query.sortOrder,
            },
            skip,
            take: limit,
            include: {
                generationJob: {
                    select: {
                        id: true,
                        type: true,
                        status: true,
                        progress: true,
                        resultType: true,
                        resultId: true,
                        errorMessage: true,
                    },
                },
            },
        }),
        prisma.chatMessage.count({ where }),
    ]);

    const totalPages = Math.ceil(totalItems / limit) || 1;

    return {
        data,
        metadata: {
            page,
            limit,
            totalItems,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1,
        },
    };
};

export const findVideosByIds = async (ids: string[]) => {
    if (ids.length === 0) {
        return [];
    }

    return prisma.video.findMany({
        where: {
            id: {
                in: ids,
            },
        },
        select: {
            id: true,
            title: true,
            description: true,
            videoUrl: true,
        },
    });
};

export const findFlashcardSetsByIds = async (ids: string[]) => {
    if (ids.length === 0) {
        return [];
    }

    return prisma.flashcardSet.findMany({
        where: {
            id: {
                in: ids,
            },
        },
        select: {
            id: true,
            title: true,
            description: true,
        },
    });
};

export const listRecentMessagesForContext = async (
    conversationId: string,
    limit = 20
) => {
    const recent = await prisma.chatMessage.findMany({
        where: { conversationId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: {
            role: true,
            content: true,
            createdAt: true,
        },
    });

    return recent.reverse();
};

export const findChatMessageByIdWithConversation = async (
    messageId: string
) => {
    return prisma.chatMessage.findUnique({
        where: { messageId },
        include: {
            conversation: {
                select: {
                    id: true,
                    userId: true,
                },
            },
        },
    });
};

export const updateChatMessageLike = async (
    messageId: string,
    like: boolean | null
) => {
    return prisma.chatMessage.update({
        where: { messageId },
        data: { like },
    });
};

type CreateGenerationJobInput = {
    userId: string;
    type: GenerationJobType;
    inputPrompt?: string | null;
    normalizedArgs?: unknown;
    resultType?: string | null;
};

export const createGenerationJob = async (input: CreateGenerationJobInput) => {
    const jsonFields = {
        ...(input.normalizedArgs !== undefined
            ? {
                  normalizedArgs: toPrismaNullableJsonInput(
                      input.normalizedArgs
                  ),
              }
            : {}),
    };

    return prisma.generationJob.create({
        data: {
            userId: input.userId,
            type: input.type,
            inputPrompt: input.inputPrompt ?? null,
            ...jsonFields,
            resultType: input.resultType ?? null,
        },
    });
};

export const updateGenerationJobQueueId = async (
    generationJobId: string,
    queueJobId: string
) => {
    return prisma.generationJob.update({
        where: { id: generationJobId },
        data: {
            queueJobId,
        },
    });
};

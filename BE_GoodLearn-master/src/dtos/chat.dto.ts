import { z } from 'zod';

const positiveIntQuery = z
    .string()
    .regex(/^\d+$/, 'Giá trị phải là số nguyên dương')
    .refine((v) => Number(v) > 0, 'Giá trị phải lớn hơn 0');

const ulidLike = z
    .string()
    .regex(/^[0-9A-HJKMNP-TV-Z]{26}$/i, 'ID cuộc hội thoại không hợp lệ');

const booleanQuery = z
    .enum(['true', 'false'])
    .transform((value) => value === 'true');

export const ListChatConversationQueryDto = z.object({
    page: positiveIntQuery.optional().default('1'),
    limit: positiveIntQuery.optional().default('20'),
    sortBy: z
        .enum(['createdAt', 'updatedAt', 'title'])
        .optional()
        .default('updatedAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    search: z.string().trim().optional(),
});

export type ListChatConversationQueryDataDto = z.infer<
    typeof ListChatConversationQueryDto
>;

export const ChatConversationParamsDto = z.object({
    conversationId: ulidLike,
});

export type ChatConversationParamsDataDto = z.infer<
    typeof ChatConversationParamsDto
>;

export const ListChatMessageQueryDto = z.object({
    page: positiveIntQuery.optional().default('1'),
    limit: positiveIntQuery.optional().default('30'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
    includeToolMessages: booleanQuery.optional().default(false),
});

export type ListChatMessageQueryDataDto = z.infer<
    typeof ListChatMessageQueryDto
>;

export const ChatStreamRequestDto = z.object({
    conversationId: ulidLike.optional(),
    message: z
        .string()
        .min(1, 'Nội dung tin nhắn là bắt buộc')
        .max(10000, 'Nội dung tin nhắn không được vượt quá 10000 ký tự')
        .trim(),
    model: z.string().max(120, 'Model không hợp lệ').optional(),
    temperature: z
        .number()
        .min(0, 'temperature tối thiểu là 0')
        .max(2, 'temperature tối đa là 2')
        .optional(),
    maxTokens: z
        .number()
        .int('maxTokens phải là số nguyên')
        .min(64, 'maxTokens tối thiểu là 64')
        .max(8192, 'maxTokens tối đa là 8192')
        .optional(),
});

export type ChatStreamRequestDataDto = z.infer<typeof ChatStreamRequestDto>;

export const ChatMessageParamsDto = z.object({
    messageId: z.string().uuid('ID tin nhắn không hợp lệ'),
});

export type ChatMessageParamsDataDto = z.infer<typeof ChatMessageParamsDto>;

export const UpdateChatMessageLikeDto = z.object({
    like: z.boolean().nullable(),
});

export type UpdateChatMessageLikeDataDto = z.infer<
    typeof UpdateChatMessageLikeDto
>;

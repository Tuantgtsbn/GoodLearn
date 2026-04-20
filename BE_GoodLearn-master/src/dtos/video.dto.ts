import { z } from 'zod';

const positiveIntQuery = z
    .string()
    .regex(/^\d+$/, 'Giá trị phải là số nguyên dương')
    .refine((value) => Number(value) > 0, 'Giá trị phải lớn hơn 0');

const booleanFromQuery = z
    .enum(['true', 'false'])
    .transform((value) => value === 'true');

const visibilityScopeQuery = z.enum(['mine', 'public']);

export const VideoParamsDto = z.object({
    id: z.string().uuid('ID video không hợp lệ'),
});

export type VideoParamsDataDto = z.infer<typeof VideoParamsDto>;

export const ListVideoQueryDto = z.object({
    page: positiveIntQuery.optional().default('1'),
    limit: positiveIntQuery.optional().default('12'),
    sortBy: z
        .enum(['createdAt', 'viewCount', 'likeCount'])
        .optional()
        .default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    search: z.string().trim().optional(),
    gradeLevel: z
        .string()
        .regex(/^\d+$/, 'gradeLevel phải là số nguyên')
        .transform(Number)
        .refine(
            (value) => value >= 1 && value <= 12,
            'gradeLevel phải từ 1 đến 12'
        )
        .optional(),
    isPublic: booleanFromQuery.optional(),
    scope: visibilityScopeQuery.optional(),
});

export type ListVideoQueryDataDto = z.infer<typeof ListVideoQueryDto>;

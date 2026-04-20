import z from 'zod';

export const GetTagsDto = z.object({
    page: z.string().optional().default('1'),
    limit: z.string().optional(),
    sortBy: z
        .enum(['name', 'createdAt', 'updatedAt'])
        .optional()
        .default('name'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
    search: z.string().optional(),
});

export const GetTagByIdDto = z.object({
    id: z.string().uuid('Invalid tag ID format'),
});

export const GetTagBySlugDto = z.object({
    slug: z.string().min(1, 'Slug is required'),
});

export const UpdateTagDto = z.object({
    name: z.string().min(1, 'Tag name is required'),
});

export const AddTagDto = z.object({
    name: z.string().min(1, 'Tag name is required'),
});

export type GetTagsDataDto = z.infer<typeof GetTagsDto>;
export type GetTagByIdDataDto = z.infer<typeof GetTagByIdDto>;
export type GetTagBySlugDataDto = z.infer<typeof GetTagBySlugDto>;
export type AddTagDataDto = z.infer<typeof AddTagDto>;
export type UpdateTagDataDto = z.infer<typeof UpdateTagDto>;

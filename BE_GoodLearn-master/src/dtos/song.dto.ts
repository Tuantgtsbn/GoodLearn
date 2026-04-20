import { z } from 'zod';

export const CreateSongDto = z.object({
    title: z.string().min(1, 'Title is required').trim(),
    artists: z
        .any()
        .transform((val) => {
            if (!val || val === '') return [];
            if (Array.isArray(val)) return val;
            if (typeof val === 'string') {
                try {
                    const parsed = JSON.parse(val);
                    return Array.isArray(parsed) ? parsed : [parsed];
                } catch {
                    return val
                        .split(',')
                        .map((id: string) => id.trim())
                        .filter(Boolean);
                }
            }
            return [];
        })
        .pipe(
            z.array(z.string().trim()).min(1, 'At least one artist is required')
        ),
    genre: z.string().trim().optional(),
    durationSeconds: z.coerce.number().optional(),
    hasReferenceAudio: z
        .string()
        .optional()
        .transform((val) => {
            if (val === undefined || val === '' || !val) return false;
            return val === 'true' || val === '1';
        }),
});

export type CreateSongDataDto = z.infer<typeof CreateSongDto>;

const positiveIntQuery = z
    .string()
    .regex(/^\d+$/, 'Giá trị phải là số nguyên dương')
    .refine((value) => Number(value) > 0, 'Giá trị phải lớn hơn 0');

export const ListSongQueryDto = z.object({
    page: positiveIntQuery.optional().default('1'),
    limit: positiveIntQuery.optional().default('12'),
    sortBy: z.enum(['createdAt', 'title']).optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    search: z.string().trim().optional(),
});
export type ListSongQueryDataDto = z.infer<typeof ListSongQueryDto>;

export const SongParamsDto = z.object({
    id: z.string().uuid('ID không hợp lệ'),
});
export type SongParamsDataDto = z.infer<typeof SongParamsDto>;

export const ListSongScoreQueryDto = z.object({
    page: positiveIntQuery.optional().default('1'),
    limit: positiveIntQuery.optional().default('12'),
    sortBy: z
        .enum(['createdAt', 'totalScore'])
        .optional()
        .default('totalScore'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});
export type ListSongScoreQueryDataDto = z.infer<typeof ListSongScoreQueryDto>;

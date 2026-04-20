import { z } from 'zod';

// ─── Helpers ───────────────────────────────────────────────────────────────

const positiveIntQuery = z
    .string()
    .regex(/^\d+$/, 'Giá trị phải là số nguyên dương')
    .refine((v) => Number(v) > 0, 'Giá trị phải lớn hơn 0');

const booleanFromQuery = z
    .enum(['true', 'false'])
    .transform((v) => v === 'true');

const visibilityScopeQuery = z.enum(['mine', 'public']);

// ─── Create: 1 card trong bộ thẻ ───────────────────────────────────────────

export const CreateFlashcardItemDto = z.object({
    type: z
        .enum(['BASIC', 'MULTIPLE_CHOICE', 'TRUE_FALSE', 'FILL_IN_THE_BLANK'])
        .optional()
        .default('BASIC'),
    frontContent: z.string().min(1, 'Nội dung mặt trước là bắt buộc').trim(),
    backContent: z.string().min(1, 'Nội dung mặt sau là bắt buộc').trim(),
    frontImageUrl: z.string().url('URL ảnh mặt trước không hợp lệ').optional(),
    backImageUrl: z.string().url('URL ảnh mặt sau không hợp lệ').optional(),
    audioUrl: z.string().url('URL audio không hợp lệ').optional(),
    cardOrder: z.number().int().min(0).optional().default(0),
});

export type CreateFlashcardItemDataDto = z.infer<typeof CreateFlashcardItemDto>;

// ─── Create: Bộ thẻ kèm danh sách thẻ con ──────────────────────────────────

export const CreateFlashcardSetDto = z.object({
    title: z
        .string()
        .min(1, 'Tiêu đề là bắt buộc')
        .max(255, 'Tiêu đề không được vượt quá 255 ký tự')
        .trim(),
    description: z
        .string()
        .max(500, 'Mô tả không được vượt quá 500 ký tự')
        .trim()
        .optional(),
    subjectId: z.string().uuid('ID môn học không hợp lệ').optional(),
    gradeLevel: z
        .number()
        .int()
        .min(1, 'Khối lớp tối thiểu là 1')
        .max(12, 'Khối lớp tối đa là 12')
        .optional(),
    isPublic: z.boolean().optional().default(false),
    cards: z
        .array(CreateFlashcardItemDto)
        .min(1, 'Bộ thẻ phải có ít nhất 1 thẻ'),
});

export type CreateFlashcardSetDataDto = z.infer<typeof CreateFlashcardSetDto>;

// ─── List: Query filters ────────────────────────────────────────────────────

export const ListFlashcardSetQueryDto = z.object({
    page: positiveIntQuery.optional().default('1'),
    limit: positiveIntQuery.optional().default('12'),
    sortBy: z
        .enum(['createdAt', 'viewCount', 'likeCount'])
        .optional()
        .default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    search: z.string().trim().optional(),
    subjectId: z.string().uuid('ID môn học không hợp lệ').optional(),
    gradeLevel: z
        .string()
        .regex(/^\d+$/, 'gradeLevel phải là số nguyên')
        .transform(Number)
        .refine((v) => v >= 1 && v <= 12, 'gradeLevel phải từ 1 đến 12')
        .optional(),
    isPublic: booleanFromQuery.optional(),
    scope: visibilityScopeQuery.optional(),
});

export type ListFlashcardSetQueryDataDto = z.infer<
    typeof ListFlashcardSetQueryDto
>;

// ─── Params ─────────────────────────────────────────────────────────────────

export const FlashcardSetParamsDto = z.object({
    id: z.string().uuid('ID bộ thẻ không hợp lệ'),
});

export type FlashcardSetParamsDataDto = z.infer<typeof FlashcardSetParamsDto>;

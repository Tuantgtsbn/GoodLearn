import { z } from 'zod';

const positiveIntQuery = z
    .string()
    .regex(/^\d+$/, 'Giá trị phải là số nguyên dương')
    .refine((value) => Number(value) > 0, 'Giá trị phải lớn hơn 0');

const booleanFromQuery = z
    .enum(['true', 'false'])
    .transform((value) => value === 'true');

export const StartExamDto = z.object({
    quizId: z.string().uuid('quizId không hợp lệ'),
});

export type StartExamDataDto = z.infer<typeof StartExamDto>;

export const SaveExamAnswerDto = z.object({
    attemptId: z.string().uuid('attemptId không hợp lệ'),
    questionId: z.string().uuid('questionId không hợp lệ'),
    selectedOptions: z.array(z.string().trim().min(1)).optional(),
    answer: z
        .union([z.string().trim().min(1), z.array(z.string().trim().min(1))])
        .optional(),
});

export type SaveExamAnswerDataDto = z.infer<typeof SaveExamAnswerDto>;

export const SubmitExamDto = z.object({
    attemptId: z.string().uuid('attemptId không hợp lệ'),
});

export type SubmitExamDataDto = z.infer<typeof SubmitExamDto>;

export const GetExamAttemptParamsDto = z.object({
    attemptId: z.string().uuid('attemptId không hợp lệ'),
});

export type GetExamAttemptParamsDataDto = z.infer<
    typeof GetExamAttemptParamsDto
>;

export const GetExamLeaderboardParamsDto = z.object({
    quizId: z.string().uuid('quizId không hợp lệ'),
});

export type GetExamLeaderboardParamsDataDto = z.infer<
    typeof GetExamLeaderboardParamsDto
>;

export const ListExamsQueryDto = z.object({
    page: positiveIntQuery.optional().default('1'),
    limit: positiveIntQuery.optional().default('12'),
    sortBy: z
        .enum([
            'createdAt',
            'updatedAt',
            'title',
            'totalAttempts',
            'totalCompletions',
            'averageScore',
        ])
        .optional()
        .default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    search: z.string().trim().optional(),
    subjectId: z.string().uuid('subjectId không hợp lệ').optional(),
    testCategoryId: z.string().uuid('testCategoryId không hợp lệ').optional(),
    gradeLevel: z.preprocess((value) => {
        if (value === undefined || value === '') return undefined;
        return Number(value);
    }, z.number().int().min(1).max(12).optional()),
    isPublic: booleanFromQuery.optional(),
    isFeatured: booleanFromQuery.optional(),
    isOfSystem: booleanFromQuery.optional(),
});

export type ListExamsQueryDataDto = z.infer<typeof ListExamsQueryDto>;

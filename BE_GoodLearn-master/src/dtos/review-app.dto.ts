import { z } from 'zod';

export const CreateReviewAppDto = z.object({
    rating: z
        .number()
        .min(1, 'Rating phải từ 1')
        .max(5, 'Rating phải tối đa 5')
        .refine((val) => {
            return val % 0.5 === 0;
        }, 'Rating phải là bội số của 0.5'),
    content: z
        .string()
        .min(1, 'Nội dung đánh giá là bắt buộc')
        .max(1000, 'Nội dung đánh giá không được vượt quá 1000 ký tự')
        .trim(),
});

export type CreateReviewAppDataDto = z.infer<typeof CreateReviewAppDto>;

export const UpdateReviewAppDto = z.object({
    rating: z
        .number()
        .min(1, 'Rating phải từ 1')
        .max(5, 'Rating phải tối đa 5')
        .refine((val) => {
            return val % 0.5 === 0;
        }, 'Rating phải là bội số của 0.5')
        .optional(),
    content: z
        .string()
        .min(1, 'Nội dung đánh giá là bắt buộc')
        .max(1000, 'Nội dung đánh giá không được vượt quá 1000 ký tự')
        .trim()
        .optional(),
});

export type UpdateReviewAppDataDto = z.infer<typeof UpdateReviewAppDto>;

import { z } from 'zod';

export const UpdateUserDto = z.object({
    username: z.string().min(1, 'Username không được để trống').optional(),
    fullName: z.string().min(1, 'Họ tên không được để trống').optional(),
    gender: z
        .string()
        .refine((value) => ['MALE', 'FEMALE', 'OTHER'].includes(value), {
            message: 'Giới tính không hợp lệ',
        })
        .optional(),
    phone: z
        .string()
        .min(10, 'Số điện thoại phải có ít nhất 10 ký tự')
        .regex(/^\d+$/, 'Số điện thoại không hợp lệ')
        .optional(),
    dateOfBirth: z.coerce
        .date({
            error: 'Ngày sinh không hợp lệ',
        })
        .optional(),
    bio: z.string().optional(),
    gradeLevel: z.coerce
        .number()
        .int()
        .min(1)
        .max(12, 'Lớp học phải từ 1 đến 12')
        .optional(),
    address: z
        .object({
            detail: z.string().min(1, 'Địa chỉ chi tiết bắt buộc'),
            ward: z.string().min(1, 'Xã/Phường bắt buộc'),
            district: z.string().optional(),
            city: z.string().min(1, 'Tỉnh/Thành phố bắt buộc'),
            country: z.string().min(1, 'Quốc gia bắt buộc'),
        })
        .optional(),
});

export type UpdateUserDataDto = z.infer<typeof UpdateUserDto>;

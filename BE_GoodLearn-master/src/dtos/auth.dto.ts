import { z } from 'zod';

export const RegisterUserDto = z.object({
    username: z.string().min(1),
    email: z.email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
    dateOfBirth: z.coerce.date('Ngày sinh không hợp lệ'),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER'], 'Giới tính không hợp lệ'),
    phone: z
        .string()
        .min(10, 'Số điện thoại phải có ít nhất 10 ký tự')
        .regex(/^\d+$/, 'Số điện thoại không hợp lệ'),
    address: z.object({
        detail: z.string().min(1, 'Địa chỉ bắt buộc'),
        ward: z.string().min(1, 'Xã,phường bắt buộc'),
        district: z.string().optional(),
        city: z.string().min(1, 'Tỉnh,thành phố bắt buộc'),
        country: z.string().min(1, 'Quốc gia bắt buộc'),
    }),
    fullName: z.string().min(1, 'Họ tên bắt buộc'),
    bio: z.string().optional(),
    gradeLevel: z.coerce
        .number()
        .int()
        .min(1)
        .max(12, 'Lớp học phải từ 1 đến 12')
        .optional(),
});

export type RegisterUserDataDto = z.infer<typeof RegisterUserDto>;

export const RequestForgotPasswordDto = z.object({
    email: z.email('Email không hợp lệ'),
});

export type RequestForgotPasswordDataDto = z.infer<
    typeof RequestForgotPasswordDto
>;

export const VerifyForgotPasswordDto = z.object({
    email: z.email('Email không hợp lệ'),
    otp: z.string().min(6, 'OTP phải có ít nhất 6 ký tự'),
});

export type VerifyForgotPasswordDataDto = z.infer<
    typeof VerifyForgotPasswordDto
>;

export const ResetPasswordDto = z.object({
    currentPassword: z
        .string()
        .min(6, 'Mật khẩu hiện tại phải có ít nhất 6 ký tự'),
    newPassword: z
        .string()
        .min(6, 'Mật khẩu mới phải có ít nhất 6 ký tự')
        .max(32, 'Mật khẩu mới không được quá 32 ký tự'),
});

export type ResetPasswordDataDto = z.infer<typeof ResetPasswordDto>;

export const verifyOtpDto = z.object({
    email: z.string().trim().email('Email không hợp lệ').toLowerCase(),
    otp: z
        .string()
        .trim()
        .regex(/^\d{6}$/, 'OTP phải gồm 6 chữ số'),
});

export type VerifyOtpDataDto = z.infer<typeof verifyOtpDto>;

export const LoginDto = z.object({
    email: z.string().email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

export type LoginDataDto = z.infer<typeof LoginDto>;

export const refreshTokenDto = z.object({
    refreshToken: z.string().trim().min(1, 'refreshToken là bắt buộc'),
});

export type RefreshTokenDataDto = z.infer<typeof refreshTokenDto>;

export const googleAuthSchema = z.object({
    idToken: z.string().trim().min(1, 'idToken là bắt buộc'),
});

export type GoogleAuthDataDto = z.infer<typeof googleAuthSchema>;

import { Request, Response } from 'express';
import asyncHandler from '@src/helpers/asyncHandler';
import { BadRequestResponse, SuccessResponse } from '@src/core/ApiResponse';
import authService from '@src/services/auth.service';
import { findUserByEmail, findUserById } from '@src/daos/auth.dao';
import { TokenPayload } from '@src/middleware/auth.middleware';
import googleOAuthService from '@src/services/googleOAuth.service';
import { User } from '@prisma/client';
import prisma from '@src/config/prisma';
import {
    generateAccessToken,
    generateRefreshToken,
} from '@src/helpers/generateToken';

const registerUser = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.registerWithEmailPassword(req.body);

    return new SuccessResponse(
        result,
        'Đăng ký thành công. Vui lòng kiểm tra OTP trong email'
    ).send(res);
});

const verifyRegistrationOTP = asyncHandler(
    async (req: Request, res: Response) => {
        const { email, otp } = req.body;
        const result = await authService.verifyRegisterOtp(email, otp);

        return new SuccessResponse(result, 'Xác minh OTP thành công').send(res);
    }
);

const loginByEmailPassword = asyncHandler(
    async (req: Request, res: Response) => {
        const { email, password } = req.body;
        const result = await authService.loginWithEmailPassword(
            email,
            password
        );

        return new SuccessResponse(result, 'Đăng nhập thành công').send(res);
    }
);

const resendRegistrationOTP = asyncHandler(
    async (
        req: Request<{}, {}, { email: string }>,
        res: Response<SuccessResponse<{ message: string }>>
    ) => {
        const { email } = req.body;
        const result = await authService.resendRegistrationOTP(email);
        return new SuccessResponse(result, 'Đã gửi lại OTP thành công').send(
            res
        );
    }
);

const refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken: incomingRefreshToken } = req.body;
    const result = await authService.refreshAccessToken(incomingRefreshToken);

    return new SuccessResponse(result, 'Làm mới access token thành công').send(
        res
    );
});

const logout = asyncHandler(
    async (req: Request, res: Response<SuccessResponse<{}>>) => {
        return new SuccessResponse({}, 'Đăng xuất thành công').send(res);
    }
);

const getMe = asyncHandler(
    async (req: Request, res: Response<SuccessResponse<any>>) => {
        const user = req.user as TokenPayload;
        const result = await findUserById(user.id);
        const { passwordHash, ...userWithoutPassword } = result || {};
        if (!result) {
            return new BadRequestResponse('User not found').send(res);
        }
        return new SuccessResponse(
            userWithoutPassword,
            'Lấy thông tin thành công'
        ).send(res);
    }
);

const getUrlGoogleAuth = asyncHandler(
    async (req: Request, res: Response<SuccessResponse<any>>) => {
        const url = googleOAuthService.getAuthorizationUrl();
        return new SuccessResponse({ url }, 'Lấy URL thành công').send(res);
    }
);

const loginByGoogle = asyncHandler(
    async (
        req: Request<{}, {}, { code: string }>,
        res: Response<
            SuccessResponse<{
                user: User;
                accessToken: string;
                refreshToken: string;
            }>
        >
    ) => {
        const { code } = req.body;
        if (!code || typeof code !== 'string') {
            return new BadRequestResponse('Invalid code');
        }
        try {
            const { accessToken: googleAccessToken } =
                await googleOAuthService.getAccessToken(code);
            const userInfo =
                await googleOAuthService.getUserInfo(googleAccessToken);
            const user = await findUserByEmail(userInfo.email);
            if (!user) {
                return new BadRequestResponse(
                    'Người dùng không liên kết với tài khoản này.'
                ).send(res);
            }

            const { passwordHash, ...userWithoutPassword } = user;

            await prisma.user.update({
                where: {
                    id: user.id,
                },
                data: {
                    lastLoginAt: new Date(),
                },
            });

            await prisma.userAuthProvider.upsert({
                where: {
                    userId_provider: {
                        userId: user.id,
                        provider: 'GOOGLE',
                    },
                },
                update: {
                    providerUserId: userInfo.googleId,
                },
                create: {
                    userId: user.id,
                    provider: 'GOOGLE',
                    providerUserId: userInfo.googleId,
                },
            });

            const accessToken = generateAccessToken({
                id: user.id,
                email: user.email,
                role: user.role,
                username: user.username,
            });
            const refreshToken = generateRefreshToken({
                id: user.id,
                email: user.email,
                role: user.role,
                username: user.username,
            });
            return new SuccessResponse(
                { user: userWithoutPassword, accessToken, refreshToken },
                'Đăng nhập thành công'
            ).send(res);
        } catch (error) {
            console.error(error);
            return new BadRequestResponse(
                'Lỗi khi lấy thông tin từ Google'
            ).send(res);
        }
    }
);

const requestForgotPassword = asyncHandler(
    async (
        req: Request<{}, {}, { email: string }>,
        res: Response<SuccessResponse<{ message: string }>>
    ) => {
        const { email } = req.body;
        const result = await authService.requestForgotPassword(email);
        return new SuccessResponse(result, result.message).send(res);
    }
);

const verifyForgotPassword = asyncHandler(
    async (
        req: Request<{}, {}, { email: string; otp: string }>,
        res: Response<SuccessResponse<{ message: string }>>
    ) => {
        const { email, otp } = req.body;
        const result = await authService.verifyForgotPasswordOTP(email, otp);
        return new SuccessResponse(result, result.message).send(res);
    }
);

const resetPassword = asyncHandler(
    async (
        req: Request<{}, {}, { email: string; password: string }>,
        res: Response<SuccessResponse<{ message: string }>>
    ) => {
        const { email, password } = req.body;
        const result = await authService.resetPassword(email, password);
        return new SuccessResponse(result, result.message).send(res);
    }
);

const changePassword = asyncHandler(
    async (
        req: Request<{}, {}, { currentPassword: string; newPassword: string }>,
        res: Response<SuccessResponse<{ message: string }>>
    ) => {
        const user = req.user as TokenPayload;
        const { currentPassword, newPassword } = req.body;
        const result = await authService.changePassword(
            user.id,
            currentPassword,
            newPassword
        );
        return new SuccessResponse(result, result.message).send(res);
    }
);

export default {
    registerUser,
    verifyRegistrationOTP,
    loginByEmailPassword,
    refreshToken,
    logout,
    getMe,
    getUrlGoogleAuth,
    loginByGoogle,
    requestForgotPassword,
    verifyForgotPassword,
    resetPassword,
    resendRegistrationOTP,
    changePassword,
};

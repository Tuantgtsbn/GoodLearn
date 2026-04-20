import jwt from 'jsonwebtoken';
import prisma from '@src/config/prisma';
import { REFRESH_TOKEN_SECRET_KEY } from '@src/config/constants';
import { CustomError, ErrorType, ValidationError } from '@src/core/Error';
import { compareCode, hashCode } from '@src/helpers/generateCode';
import {
    generateAccessToken,
    generateRefreshToken,
} from '@src/helpers/generateToken';
import { RegisterUserDataDto } from '@src/dtos/auth.dto';
import { createQueryBuilder } from '@src/helpers/queryBuilder';
import otpService from './otp.service';
import { findUserByEmail } from '@src/daos/auth.dao';
import { AuthFailureResponse } from '@src/core/ApiResponse';

const sendRegisterOtp = async (userId: string, email: string) => {
    return otpService.createAndSend(
        email,
        'REGISTER_ACCOUNT',
        userId,
        'Xác thực đăng ký tài khoản bệnh nhân'
    );
};

const registerWithEmailPassword = async (data: RegisterUserDataDto) => {
    const { address, password, ...userData } = data;
    const userQuery = createQueryBuilder('user');

    const existingUser = await userQuery.findUnique({ email: userData.email });
    const hashPassword = await hashCode(password);

    if (existingUser) {
        throw new ValidationError(
            [
                {
                    field: 'email',
                    message: 'Email đã tồn tại.',
                },
            ],
            'Email đã tồn tại.'
        );
    }

    // ensure birthday is an ISO DateTime that Prisma accepts
    if (userData.dateOfBirth) {
        const dateOfBirth = new Date(userData.dateOfBirth);
        if (Number.isNaN(dateOfBirth.getTime())) {
            throw new ValidationError([
                { field: 'dateOfBirth', message: 'Ngày sinh không hợp lệ' },
            ]);
        }
        userData.dateOfBirth = dateOfBirth;
    }

    try {
        const result = await prisma.$transaction(async (prisma) => {
            const newAddress = await prisma.address.create({
                data: {
                    ...address,
                    district: address.district || null,
                },
            });
            const user = await prisma.user.create({
                data: {
                    ...userData,
                    gradeLevel: userData.gradeLevel || null,
                    passwordHash: hashPassword,
                    addressId: newAddress.id,
                    bio: userData.bio || null,
                    isVerified: false,
                    isActive: false,
                },
            });
            return user;
        });
        const otpResult = await sendRegisterOtp(result.id, result.email);
        console.log('OTP Result:', otpResult);
        return {
            data: result,
            otpResult,
        };
    } catch (error) {
        console.log(error);
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            'Đăng ký tài khoản thất bại. Vui lòng thử lại'
        );
    }
};

const verifyRegisterOtp = async (email: string, otp: string) => {
    const verifyResult = await otpService.verify(
        email,
        otp,
        'REGISTER_ACCOUNT'
    );

    if (!verifyResult.success) {
        throw new ValidationError(
            [
                {
                    field: 'otp',
                    message: 'Invalid or expired OTP',
                },
            ],
            verifyResult.message
        );
    }

    const user = await findUserByEmail(email);

    if (!user) {
        throw new ValidationError(
            [
                {
                    field: 'email',
                    message: 'User not found',
                },
            ],
            'Người dùng không tồn tại'
        );
    }

    await prisma.$transaction([
        prisma.verificationCode.updateMany({
            where: {
                userId: user.id,
                type: 'REGISTER_ACCOUNT',
            },
            data: {
                used: true,
            },
        }),
        prisma.user.update({
            where: { id: user.id },
            data: {
                isVerified: true,
            },
        }),
    ]);

    return {
        message: 'Email đã xác nhận thành công',
        user,
    };
};

const loginWithEmailPassword = async (email: string, password: string) => {
    // Find user by email
    const user = await findUserByEmail(email);
    if (!user) {
        throw new AuthFailureResponse('Email hoặc mật khẩu không chính xác');
    }

    const { passwordHash: userPassword, ...userWithoutPassword } = user;

    // Compare passwords
    const isPasswordValid = await compareCode(password, userPassword!);
    if (!isPasswordValid) {
        throw new AuthFailureResponse('Email hoặc mật khẩu không chính xác');
    }
    await prisma.user.update({
        where: {
            id: user.id,
        },
        data: {
            lastLoginAt: new Date(),
        },
    });

    // Generate token and return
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
    return { user: userWithoutPassword, accessToken, refreshToken };
};

const resendRegistrationOTP = async (email: string) => {
    // Kiểm tra user tồn tại
    const user = await findUserByEmail(email);
    if (!user) {
        throw new ValidationError(
            [
                {
                    field: 'email',
                    message: 'Không tồn tại tài khoản',
                },
            ],
            'Không tồn tại tài khoản'
        );
    }

    // Kiểm tra đã verified chưa
    const auth = await prisma.user.findUnique({
        where: { id: user.id },
    });

    if (auth?.isVerified) {
        throw new ValidationError(
            [
                {
                    field: 'email',
                    message: 'Email đã được xác thực',
                },
            ],
            'Email đã được xác thực'
        );
    }

    // Resend OTP
    const result = await otpService.resend(
        email,
        'REGISTER_ACCOUNT',
        'Xác thực tài khoản'
    );

    if (!result.success) {
        throw new ValidationError(
            [
                {
                    field: 'otp',
                    message: result.message,
                },
            ],
            result.message
        );
    }

    return {
        success: true,
        message: 'Đã gửi lại OTP thành công',
        time: result.time,
    };
};

const refreshAccessToken = async (refreshToken: string) => {
    let decodedPayload: any;

    try {
        decodedPayload = jwt.verify(
            refreshToken,
            REFRESH_TOKEN_SECRET_KEY || 'fallback-secret'
        );
    } catch {
        throw new CustomError(
            ErrorType.INVALID_REFRESH_TOKEN,
            'Refresh token không hợp lệ hoặc đã hết hạn'
        );
    }

    const tokenRecord = await prisma.refreshToken.findFirst({
        where: {
            token: refreshToken,
            revoked: false,
        },
        select: {
            id: true,
            userId: true,
            expiresAt: true,
        },
    });

    if (!tokenRecord) {
        throw new CustomError(
            ErrorType.INVALID_REFRESH_TOKEN,
            'Refresh token không tồn tại'
        );
    }

    if (tokenRecord.expiresAt.getTime() < Date.now()) {
        await prisma.refreshToken.update({
            where: { id: tokenRecord.id },
            data: { revoked: true },
        });

        throw new CustomError(
            ErrorType.INVALID_REFRESH_TOKEN,
            'Refresh token đã hết hạn'
        );
    }

    const user = await prisma.user.findUnique({
        where: { id: tokenRecord.userId },
        select: {
            id: true,
            email: true,
            username: true,
            role: true,
            isActive: true,
        },
    });

    if (!user || !user.isActive) {
        throw new CustomError(
            ErrorType.UNAUTHORIZED,
            'Người dùng không hợp lệ'
        );
    }

    const accessToken = generateAccessToken({
        id: decodedPayload.id || user.id,
        email: user.email,
        role: user.role,
        username: user.username,
    });

    return {
        accessToken,
        refreshToken,
    };
};

const requestForgotPassword = async (email: string) => {
    const user = await findUserByEmail(email);
    if (!user) {
        throw new ValidationError(
            [
                {
                    field: 'email',
                    message: 'Không tồn tại tài khoản',
                },
            ],
            'Không tồn tại tài khoản'
        );
    }

    const result = await otpService.createAndSend(
        user.email,
        'FORGOT_PASSWORD',
        user.id,
        'Yêu cầu đặt lại mật khẩu'
    );

    if (!result.success) {
        throw new ValidationError(
            [
                {
                    field: 'otp',
                    message: result.message,
                },
            ],
            result.message
        );
    }

    return {
        success: true,
        message: 'Đã gửi OTP về email của bạn',
        time: result.time,
    };
};

const verifyForgotPasswordOTP = async (email: string, otp: string) => {
    const user = await findUserByEmail(email);
    if (!user) {
        throw new ValidationError(
            [
                {
                    field: 'email',
                    message: 'Email không tồn tại',
                },
            ],
            'Email không tồn tại'
        );
    }

    const verifyResult = await otpService.verify(
        user.email,
        otp,
        'FORGOT_PASSWORD'
    );
    if (!verifyResult.success) {
        throw new ValidationError(
            [
                {
                    field: 'otp',
                    message: 'Mã OTP không chính xác hoặc đã hết hạn',
                },
            ],
            verifyResult.message
        );
    }

    return {
        message: 'Xác thực OTP thành công. Bạn có thể đặt lại mật khẩu',
    };
};

const resetPassword = async (email: string, newPassword: string) => {
    const user = await findUserByEmail(email);
    if (!user) {
        throw new ValidationError(
            [
                {
                    field: 'email',
                    message: 'Email không tồn tại',
                },
            ],
            'Email không tồn tại'
        );
    }

    const recentVerifiedOTP = await prisma.verificationCode.findFirst({
        where: {
            email,
            type: 'FORGOT_PASSWORD',
            used: true,
            createdAt: {
                gte: new Date(Date.now() - 15 * 60 * 1000),
            },
        },
        orderBy: {
            createdAt: 'desc',
        },
    });

    if (!recentVerifiedOTP) {
        throw new ValidationError(
            [
                {
                    field: 'email',
                    message:
                        'OTP chưa được xác thực hoặc đã hết hạn. Vui lòng yêu cầu lại OTP',
                },
            ],
            'OTP chưa được xác thực hoặc đã hết hạn. Vui lòng yêu cầu lại OTP'
        );
    }

    const hashedPassword = await hashCode(newPassword);

    await prisma.user.update({
        where: {
            id: user.id,
        },
        data: {
            passwordHash: hashedPassword,
        },
    });

    await otpService.delete(email, 'FORGOT_PASSWORD');

    return {
        message: 'Đặt lại mật khẩu thành công',
    };
};

const changePassword = async (
    userId: string,
    currentPassword: string,
    newPassword: string
) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            passwordHash: true,
        },
    });

    if (!user) {
        throw new CustomError(
            ErrorType.UNAUTHORIZED,
            'Người dùng không hợp lệ'
        );
    }

    const isCurrentPasswordValid = await compareCode(
        currentPassword,
        user.passwordHash!
    );
    if (!isCurrentPasswordValid) {
        throw new ValidationError(
            [
                {
                    field: 'currentPassword',
                    message: 'Mật khẩu hiện tại không chính xác',
                },
            ],
            'Mật khẩu hiện tại không chính xác'
        );
    }

    const hashedNewPassword = await hashCode(newPassword);

    await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            passwordHash: hashedNewPassword,
        },
    });

    return {
        message: 'Đổi mật khẩu thành công',
    };
};

export default {
    registerWithEmailPassword,
    verifyRegisterOtp,
    loginWithEmailPassword,
    refreshAccessToken,
    requestForgotPassword,
    verifyForgotPasswordOTP,
    resetPassword,
    resendRegistrationOTP,
    changePassword,
};

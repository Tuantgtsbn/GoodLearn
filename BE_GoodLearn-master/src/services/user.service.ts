import prisma from '@src/config/prisma';
import { UpdateUserDataDto } from '@src/dtos/user.dto';
import { CustomError, ErrorType } from '@src/core/Error';
import { uploadBuffer, getFileUrl } from '@src/helpers/upload';
import path from 'path';

class UserService {
    async updateProfile(
        userId: string,
        data: UpdateUserDataDto,
        file?: Express.Multer.File
    ) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { address: true },
        });

        if (!user) {
            throw new CustomError(
                ErrorType.NOT_FOUND,
                'Người dùng không tồn tại'
            );
        }

        const { address, ...userData } = data;

        return await prisma.$transaction(async (tx) => {
            // 1. Update Address if provided
            if (address) {
                const { district, ...addressData } = address;
                if (user.addressId) {
                    await tx.address.update({
                        where: { id: user.addressId },
                        data: district
                            ? { ...addressData, district }
                            : { ...addressData },
                    });
                } else {
                    const newAddress = await tx.address.create({
                        data: {
                            ...address,
                            district: address.district || null,
                        },
                    });
                    await tx.user.update({
                        where: { id: userId },
                        data: { addressId: newAddress.id },
                    });
                }
            }

            // 2. Handle File Upload if provided
            let avatarData: Record<string, string> = {};
            if (file) {
                const fileExtension = path
                    .extname(file.originalname)
                    .toLowerCase();
                const storedFileName = `avatar-${userId}-${Date.now()}${fileExtension}`;
                const storageKey = `avatars/${storedFileName}`;

                // Upload to Minio
                await uploadBuffer(file.buffer, storageKey, file.mimetype);

                // Create File record
                const newFile = await tx.file.create({
                    data: {
                        ownerId: userId,
                        bucketName: process.env.BUCKET_NAME || 'goodlearn',
                        storageKey,
                        originalFileName: file.originalname,
                        storedFileName: storedFileName,
                        fileExtension: fileExtension.replace('.', ''),
                        fileType: 'avatar',
                        mimeType: file.mimetype,
                        sizeBytes: file.size,
                        storageUrl: storageKey,
                        visibility: 'public',
                        status: 'completed',
                    },
                });

                avatarData = {
                    avatarFileId: newFile.id,
                    // Persist stable key in DB; signed URL is generated when returning data.
                    avatarUrl: storageKey,
                };
            }

            // 3. Update User info
            const updatedUserData: Record<string, unknown> = {};
            for (const key in userData) {
                if (userData[key as keyof typeof userData] !== undefined) {
                    updatedUserData[key] =
                        userData[key as keyof typeof userData];
                }
            }
            const updatedUser = await tx.user.update({
                where: { id: userId },
                data: {
                    ...updatedUserData,
                    ...avatarData,
                },
                include: {
                    address: true,
                    avatarFile: {
                        select: {
                            storageKey: true,
                        },
                    },
                },
            });

            const { passwordHash, avatarFile, ...userWithoutPassword } =
                updatedUser;
            void passwordHash;
            const signedAvatarUrl = avatarFile?.storageKey
                ? await getFileUrl(avatarFile.storageKey)
                : userWithoutPassword.avatarUrl;

            return {
                ...userWithoutPassword,
                avatarUrl: signedAvatarUrl,
            };
        });
    }
    async getUserQuota(userId: string) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                userQuota: true,
            },
        });

        if (!user) {
            throw new CustomError(
                ErrorType.NOT_FOUND,
                'Người dùng không tồn tại'
            );
        }

        return {
            userId: user.id,
            email: user.email,
            quota: user.userQuota,
        };
    }
}

export default new UserService();

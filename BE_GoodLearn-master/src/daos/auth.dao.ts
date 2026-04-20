import prisma from '@src/config/prisma';
import { getFileUrl } from '@src/helpers/upload';

// Helper để xây dựng public URL cho avatar
const MINIO_BASE_URL = `${process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http'}://${process.env.MINIO_ENDPOINT || 'localhost'}:${process.env.MINIO_PORT || 9000}`;
const BUCKET_NAME = process.env.BUCKET_NAME || 'pjgoodlearn';

const buildAvatarPublicUrl = (storageKey: string) => {
    return `${MINIO_BASE_URL}/${BUCKET_NAME}/${storageKey}`;
};

const hydrateAvatarUrl = async <T extends { avatarUrl: string | null }>(
    user: (T & { avatarFile?: { storageKey: string } | null }) | null
) => {
    if (!user) {
        return null;
    }

    if (!user.avatarFile?.storageKey) {
        const userWithoutAvatarFile = { ...user };
        delete userWithoutAvatarFile.avatarFile;
        return userWithoutAvatarFile;
    }

    // Sử dụng public URL thay vì presigned URL vì avatars/ đã public
    const publicAvatarUrl = buildAvatarPublicUrl(user.avatarFile.storageKey);
    const userWithoutAvatarFile = { ...user };
    delete userWithoutAvatarFile.avatarFile;
    return {
        ...userWithoutAvatarFile,
        avatarUrl: publicAvatarUrl,
    };
};

export const findUserByEmail = async (email: string) => {
    const user = await prisma.user.findUnique({
        where: { email },
        include: {
            address: true,
            avatarFile: {
                select: {
                    storageKey: true,
                },
            },
        },
    });

    return hydrateAvatarUrl(user);
};

export const findUserById = async (id: string) => {
    const user = await prisma.user.findUnique({
        where: { id },
        include: {
            address: true,
            avatarFile: {
                select: {
                    storageKey: true,
                },
            },
        },
    });

    return hydrateAvatarUrl(user);
};

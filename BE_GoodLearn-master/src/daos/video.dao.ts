import prisma from '@src/config/prisma';
import { createQueryBuilder } from '@src/helpers/queryBuilder';

const videoQuery = createQueryBuilder('video');

export const listVideosWithPagination = async (
    where: Record<string, unknown>,
    pagination: {
        page: string;
        limit: string;
        sortBy: string;
        sortOrder: 'asc' | 'desc';
        search?: string;
    }
) => {
    return videoQuery.findManyWithPagination(
        {
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        fullName: true,
                        avatarUrl: true,
                    },
                },
            },
        },
        pagination
    );
};

export const findVideoById = async (id: string) => {
    return prisma.video.findUnique({
        where: { id },
        include: {
            user: {
                select: {
                    id: true,
                    username: true,
                    fullName: true,
                    avatarUrl: true,
                },
            },
        },
    });
};

export const updateVideoVisibility = async (id: string, isPublic: boolean) => {
    return prisma.video.update({
        where: { id },
        data: {
            isPublic,
        },
        include: {
            user: {
                select: {
                    id: true,
                    username: true,
                    fullName: true,
                    avatarUrl: true,
                },
            },
        },
    });
};

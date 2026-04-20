import {
    CreateReviewAppDataDto,
    UpdateReviewAppDataDto,
} from '@src/dtos/review-app.dto';
import { createQueryBuilder } from '@src/helpers/queryBuilder';

const reviewAppQuery = createQueryBuilder('reviewApp');

export const findReviewAppByUserId = async (userId: string) => {
    return reviewAppQuery.findUnique({
        userId,
    });
};

export const createReviewApp = async (
    data: CreateReviewAppDataDto & { userId: string }
) => {
    return reviewAppQuery.create({
        rating: data.rating,
        content: data.content,
        user: {
            connect: { id: data.userId },
        },
    });
};

export const updateReviewApp = async (
    userId: string,
    data: UpdateReviewAppDataDto
) => {
    const newDataUpdate = {};
    if (data.rating !== undefined) {
        newDataUpdate['rating'] = data.rating;
    }
    if (data.content !== undefined) {
        newDataUpdate['content'] = data.content;
    }
    return reviewAppQuery.update({ userId }, newDataUpdate);
};

export const getAllReviews = async (limit?: number, page?: number) => {
    const query = reviewAppQuery.findManyWithPagination(
        {
            where: {
                rating: { not: null },
                content: { not: '' },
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
            orderBy: { createdAt: 'desc' },
        },
        {
            limit: String(limit) || undefined,
            page: String(page) || '1',
        }
    );
    return query;
};

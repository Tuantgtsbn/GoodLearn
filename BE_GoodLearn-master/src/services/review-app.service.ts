import { CreateReviewAppDataDto } from '@src/dtos/review-app.dto';
import {
    findReviewAppByUserId,
    createReviewApp,
    updateReviewApp,
    getAllReviews,
} from '@src/daos/review-app.dao';
import { CustomError, ErrorType } from '@src/core/Error';
import prisma from '@src/config/prisma';

const submitOrUpdateReview = async (
    userId: string,
    data: CreateReviewAppDataDto
) => {
    try {
        // Kiểm tra xem user đã review chưa
        const existingReview = await findReviewAppByUserId(userId);

        if (existingReview) {
            // Nếu đã review thì cập nhật
            const updatedReview = await updateReviewApp(userId, {
                rating: data.rating,
                content: data.content,
            });
            return { review: updatedReview, isNew: false };
        } else {
            // Nếu chưa review thì tạo mới
            const newReview = await createReviewApp({ ...data, userId });
            return { review: newReview, isNew: true };
        }
    } catch (error: any) {
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            'Không thể gửi đánh giá. Vui lòng thử lại sau.'
        );
    }
};

const getReviewStats = async () => {
    try {
        // Get count and average
        const aggregate = await prisma.reviewApp.aggregate({
            _count: {
                _all: true,
            },
            _avg: {
                rating: true,
            },
        });

        const totalReviews = aggregate._count._all || 0;
        const averageRating = aggregate._avg.rating || 0;

        // Get distribution (count by rating)
        const distribution = await prisma.reviewApp.groupBy({
            by: ['rating'],
            where: {
                rating: { not: null },
            },
            _count: {
                rating: true,
            },
        });

        // Format distribution
        const ratingDistribution: Record<string, number> = {
            '5': 0,
            '4': 0,
            '3': 0,
            '2': 0,
            '1': 0,
        };

        distribution.forEach((item) => {
            if (item.rating) {
                const ratingKey = Math.round(item.rating).toString();
                if (ratingKey in ratingDistribution) {
                    ratingDistribution[ratingKey] = item._count.rating || 0;
                }
            }
        });

        return {
            totalReviews,
            averageRating: Math.round(averageRating * 10) / 10,
            ratingDistribution,
        };
    } catch (error: any) {
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            'Không thể lấy thống kê đánh giá. Vui lòng thử lại sau.'
        );
    }
};

const getPublishedReviews = async (limit: number = 10, offset: number = 0) => {
    try {
        const reviews = await getAllReviews(limit, offset);
        return reviews;
    } catch (error: any) {
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            'Không thể lấy danh sách đánh giá. Vui lòng thử lại sau.'
        );
    }
};

export default {
    submitOrUpdateReview,
    getReviewStats,
    getPublishedReviews,
};

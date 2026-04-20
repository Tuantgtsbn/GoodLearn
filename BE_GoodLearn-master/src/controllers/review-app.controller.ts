import { Request, Response } from 'express';
import { SuccessResponse } from '@src/core/ApiResponse';
import { CreateReviewAppDataDto } from '@src/dtos/review-app.dto';
import reviewAppService from '@src/services/review-app.service';
import { TokenPayload } from '@src/middleware/auth.middleware';

const submitOrUpdateReview = async (req: Request, res: Response) => {
    const body = req.body as CreateReviewAppDataDto;
    const user = req.user as TokenPayload;

    const result = await reviewAppService.submitOrUpdateReview(user.id, body);

    const message = result.isNew
        ? 'Cảm ơn bạn đã đánh giá ứng dụng!'
        : 'Cập nhật đánh giá thành công!';

    return new SuccessResponse(result.review, message).send(res);
};

const getReviewStats = async (req: Request, res: Response) => {
    const stats = await reviewAppService.getReviewStats();

    return new SuccessResponse(stats, 'Lấy thống kê đánh giá thành công').send(
        res
    );
};

const getPublishedReviews = async (req: Request, res: Response) => {
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = parseInt(req.query.offset as string) || 0;

    const reviews = await reviewAppService.getPublishedReviews(limit, offset);

    return new SuccessResponse(
        reviews,
        'Lấy danh sách đánh giá thành công'
    ).send(res);
};

export default {
    submitOrUpdateReview,
    getReviewStats,
    getPublishedReviews,
};

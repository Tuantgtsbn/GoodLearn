import { Router } from 'express';
import reviewAppController from '@src/controllers/review-app.controller';
import { validateDto } from '@src/middleware/validatation.middleware';
import { CreateReviewAppDto } from '@src/dtos/review-app.dto';
import asyncHandler from '@src/helpers/asyncHandler';
import { authenticateToken } from '@src/middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/v1/reviews/stats:
 *   get:
 *     summary: Lấy thống kê đánh giá ứng dụng
 *     description: Lấy tổng số đánh giá và rating trung bình của ứng dụng
 *     tags:
 *       - ReviewApp
 *     responses:
 *       200:
 *         description: Lấy thống kê thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Lấy thống kê đánh giá thành công
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalReviews:
 *                       type: integer
 *                       example: 42
 *                     averageRating:
 *                       type: number
 *                       example: 4.7
 */
router.get('/stats', asyncHandler(reviewAppController.getReviewStats));

/**
 * @swagger
 * /api/v1/reviews:
 *   get:
 *     summary: Lấy danh sách đánh giá công khai
 *     description: Lấy danh sách những đánh giá đã được công bố
 *     tags:
 *       - ReviewApp
 *     parameters:
 *       - name: limit
 *         in: query
 *         description: Số lượng đánh giá trên mỗi trang
 *         schema:
 *           type: integer
 *           default: 10
 *       - name: offset
 *         in: query
 *         description: Vị trí bắt đầu
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: Lấy danh sách đánh giá thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Lấy danh sách đánh giá thành công
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ReviewApp'
 */
router.get('/', asyncHandler(reviewAppController.getPublishedReviews));

/**
 * @swagger
 * /api/v1/reviews:
 *   post:
 *     summary: Gửi hoặc cập nhật đánh giá ứng dụng
 *     description: |
 *       Cho phép người dùng gửi đánh giá cho ứng dụng.
 *       - Lần đầu: Tạo mới đánh giá
 *       - Lần sau: Cập nhật đánh giá cũ (mỗi user chỉ được review 1 lần)
 *     tags:
 *       - ReviewApp
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: number
 *                 example: 4.5
 *                 description: Đánh giá từ 1 đến 5 (theo bước 0.5)
 *               content:
 *                 type: string
 *                 example: Ứng dụng rất tuyệt vời! Giao diện đẹp và dễ sử dụng.
 *                 description: Nội dung bình luận
 *             required:
 *               - rating
 *               - content
 *     responses:
 *       200:
 *         description: Gửi/Cập nhật đánh giá thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Cảm ơn bạn đã đánh giá ứng dụng!
 *                 data:
 *                   $ref: '#/components/schemas/ReviewApp'
 */
router.post(
    '/',
    authenticateToken(['/api/v1/reviews']),
    validateDto(CreateReviewAppDto, 'body'),
    asyncHandler(reviewAppController.submitOrUpdateReview)
);

export default router;

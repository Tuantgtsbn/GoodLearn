import { Router } from 'express';
import contactController from '@src/controllers/contact.controller';
import { validateDto } from '@src/middleware/validatation.middleware';
import { CreateContactDto } from '@src/dtos/contact.dto';
import asyncHandler from '@src/helpers/asyncHandler';
import { authenticateToken } from '@src/middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/v1/contacts:
 *   post:
 *     summary: Gửi form liên hệ/ý kiến
 *     description: |
 *       Cho phép người dùng gửi form liên hệ.
 *       - Nếu đã đăng nhập: Tự động liên kết với tài khoản và có thể tự động điền email
 *       - Nếu chưa đăng nhập: Gửi như khách, bắt buộc nhập đầy đủ thông tin
 *     tags:
 *       - Contact
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullname:
 *                 type: string
 *                 example: Nguyễn Văn An
 *                 description: Họ và tên đầy đủ
 *               email:
 *                 type: string
 *                 format: email
 *                 example: nguyen.van.an@example.com
 *                 description: Địa chỉ email (tự động lấy từ tài khoản nếu đã đăng nhập)
 *               phone:
 *                 type: string
 *                 example: "0123456789"
 *                 description: Số điện thoại (tùy chọn)
 *               subject:
 *                 type: string
 *                 example: Câu hỏi về việc đặt lịch khám
 *                 description: Tiêu đề (tùy chọn)
 *               content:
 *                 type: string
 *                 example: Tôi muốn biết thêm thông tin về dịch vụ khám sức khỏe...
 *                 description: Nội dung tin nhắn
 *             required:
 *               - fullname
 *               - email
 *               - content
 *     responses:
 *       200:
 *         description: Gửi form liên hệ thành công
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
 *                   example: Cảm ơn bạn đã gửi ý kiến! Chúng tôi sẽ phản hồi trong thời gian sớm nhất.
 *                 data:
 *                   $ref: '#/components/schemas/Contact'
 */
router.post(
    '/',
    authenticateToken(['/contact']),
    validateDto(CreateContactDto, 'body'),
    asyncHandler(contactController.submitContact)
);

export default router;

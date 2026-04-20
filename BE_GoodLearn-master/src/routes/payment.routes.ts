import { Router } from 'express';
import paymentController from '@src/controllers/payment.controller';
import asyncHandler from '@src/helpers/asyncHandler';
import { authenticateToken } from '@src/middleware/auth.middleware';
import { validateDto } from '@src/middleware/validatation.middleware';
import { GetPaymentsQueryDto } from '@src/dtos/payment.dto';

const router = Router();

/**
 * @swagger
 * /api/v1/payments:
 *   get:
 *     summary: Lấy danh sách thanh toán của người dùng
 *     description: Lấy danh sách các đơn thanh toán với phân trang, lọc theo trạng thái, và sắp xếp theo thời gian
 *     tags: [Payments]
 *     parameters:
 *       - name: page
 *         in: query
 *         description: Số trang (mặc định 1)
 *         schema:
 *           type: string
 *           example: '1'
 *       - name: limit
 *         in: query
 *         description: Số mục trên một trang (mặc định 10)
 *         schema:
 *           type: string
 *           example: '10'
 *       - name: sortBy
 *         in: query
 *         description: Trường để sắp xếp (mặc định createdAt)
 *         schema:
 *           type: string
 *           example: 'createdAt'
 *       - name: sortOrder
 *         in: query
 *         description: Thứ tự sắp xếp, tăng (asc) hoặc giảm (desc) (mặc định desc)
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           example: 'desc'
 *       - name: paymentStatus
 *         in: query
 *         description: Lọc theo trạng thái thanh toán
 *         schema:
 *           type: string
 *           enum: [UNPAID, PENDING, PAID, CANCELED, FAILED, REFUNDED]
 *           example: 'PAID'
 *     responses:
 *       200:
 *         description: Lấy danh sách thanh toán thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: 'Lấy danh sách thanh toán thành công'
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       orderId:
 *                         type: string
 *                         format: uuid
 *                       code:
 *                         type: string
 *                         example: 'DH20260406001'
 *                       userId:
 *                         type: string
 *                         format: uuid
 *                       packageId:
 *                         type: string
 *                         format: uuid
 *                       paymentMethod:
 *                         type: string
 *                         example: 'QR'
 *                       amountPaid:
 *                         type: string
 *                         example: '100000.00'
 *                       paymentStatus:
 *                         type: string
 *                         enum: [UNPAID, PENDING, PAID, CANCELED, FAILED, REFUNDED]
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       package:
 *                         type: object
 *                         properties:
 *                           packageId:
 *                             type: string
 *                             format: uuid
 *                           name:
 *                             type: string
 *                           type:
 *                             type: string
 *                             enum: [FREE, BASIC, PREMIUM]
 *                           price:
 *                             type: number
 *                           isPopular:
 *                             type: boolean
 *                       transactions:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: number
 *                             gateway:
 *                               type: string
 *                             transactionDate:
 *                               type: string
 *                               format: date-time
 *                             amountIn:
 *                               type: string
 *                             code:
 *                               type: string
 *                               nullable: true
 *                             transactionContent:
 *                               type: string
 *                               nullable: true
 *                             referenceNumber:
 *                               type: string
 *                               nullable: true
 *                             createdAt:
 *                               type: string
 *                               format: date-time
 *                 metadata:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: number
 *                       example: 1
 *                     limit:
 *                       type: number
 *                       example: 10
 *                     totalItems:
 *                       type: number
 *                       example: 25
 *                     totalPages:
 *                       type: number
 *                       example: 3
 *                     hasNext:
 *                       type: boolean
 *                       example: true
 *                     hasPrev:
 *                       type: boolean
 *                       example: false
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *     security:
 *       - bearerAuth: []
 */
router.get(
    '/',
    authenticateToken(),
    validateDto(GetPaymentsQueryDto, 'query'),
    asyncHandler(paymentController.getPayments as any)
);

/**
 * @swagger
 * /api/v1/payments/create-payment:
 *   post:
 *     summary: Khởi tạo thanh toán
 *     description: Tạo đơn thanh toán mới và trả về mã QR để thanh toán
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [packageId]
 *             properties:
 *               packageId:
 *                 type: string
 *                 format: uuid
 *                 description: ID của gói thanh toán
 *                 example: '550e8400-e29b-41d4-a716-446655440000'
 *     responses:
 *       200:
 *         description: Khởi tạo thanh toán thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: 'Init payment successfully'
 *                 data:
 *                   type: object
 *                   properties:
 *                     linkQR:
 *                       type: string
 *                       format: uri
 *                       description: Đường dẫn mã QR thanh toán
 *                     orderId:
 *                       type: string
 *                       format: uuid
 *                       description: ID của đơn thanh toán
 *                     amount:
 *                       type: number
 *                       description: Số tiền cần thanh toán
 *                       example: 100000
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: Gói thanh toán không tồn tại
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: 'Package not found'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *     security:
 *       - bearerAuth: []
 */
router.post(
    '/create-payment',
    authenticateToken(),
    asyncHandler(paymentController.initOrder)
);

/**
 * @swagger
 * /api/v1/payments/payment-status/{orderId}:
 *   get:
 *     summary: Kiểm tra trạng thái thanh toán
 *     description: Lấy trạng thái hiện tại của một đơn thanh toán
 *     tags: [Payments]
 *     parameters:
 *       - name: orderId
 *         in: path
 *         required: true
 *         description: ID của đơn thanh toán
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lấy trạng thái thanh toán thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: 'Get order status successfully'
 *                 data:
 *                   type: object
 *                   properties:
 *                     orderId:
 *                       type: string
 *                       format: uuid
 *                     paymentStatus:
 *                       type: string
 *                       enum: [UNPAID, PENDING, PAID, CANCELED, FAILED, REFUNDED]
 *                       example: 'PAID'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: Đơn thanh toán không tồn tại
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: 'Order not found'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *     security:
 *       - bearerAuth: []
 */
router.get(
    '/payment-status/:orderId',
    authenticateToken(),
    asyncHandler(paymentController.getOrderStatus as any)
);

/**
 * @swagger
 * /api/v1/payments/webhook:
 *   post:
 *     summary: Webhook xử lý kết quả thanh toán
 *     description: Nhận và xử lý dữ liệu từ cổng thanh toán (SePay, VNPay, etc.)
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               gateway:
 *                 type: string
 *                 description: Tên cổng thanh toán
 *                 example: 'SePay'
 *               code:
 *                 type: string
 *                 description: Mã đơn thanh toán
 *                 example: 'DH20260406001'
 *               transferAmount:
 *                 type: number
 *                 description: Số tiền chuyển
 *                 example: 100000
 *               transactionDate:
 *                 type: string
 *                 format: date-time
 *                 description: Thời gian giao dịch
 *               referenceNumber:
 *                 type: string
 *                 description: Mã tham chiếu giao dịch
 *                 nullable: true
 *               transactionContent:
 *                 type: string
 *                 description: Nội dung giao dịch
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Webhook được xử lý thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: 'Payment processed successfully'
 *                 data:
 *                   type: object
 *       400:
 *         description: Yêu cầu không hợp lệ hoặc dữ liệu bị trùng lặp
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: 'Duplicate transaction'
 *       401:
 *         description: API Key không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: 'Unauthorized'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post('/webhook', asyncHandler(paymentController.webhookOrder as any));

export default router;

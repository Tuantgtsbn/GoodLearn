import { Router } from 'express';
import flashcardController from '@src/controllers/flashcard.controller';
import { validateDto } from '@src/middleware/validatation.middleware';
import {
    CreateFlashcardSetDto,
    ListFlashcardSetQueryDto,
    FlashcardSetParamsDto,
} from '@src/dtos/flashcard.dto';
import asyncHandler from '@src/helpers/asyncHandler';
import { authenticateToken } from '@src/middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Flashcard Sets
 *   description: Quản lý bộ thẻ flashcard
 */

/**
 * @swagger
 * /api/v1/flashcard-sets:
 *   get:
 *     summary: Lấy danh sách bộ thẻ flashcard
 *     tags:
 *       - Flashcard Sets
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: string
 *           default: "1"
 *         description: Trang hiện tại
 *       - in: query
 *         name: limit
 *         schema:
 *           type: string
 *           default: "12"
 *         description: Số bộ thẻ mỗi trang
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Tìm kiếm theo tiêu đề
 *       - in: query
 *         name: subjectId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Lọc theo ID môn học
 *       - in: query
 *         name: gradeLevel
 *         schema:
 *           type: string
 *         description: Lọc theo khối lớp (1–12)
 *       - in: query
 *         name: isPublic
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Lọc theo trạng thái công khai
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, viewCount, likeCount]
 *           default: createdAt
 *         description: Sắp xếp theo trường
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Thứ tự sắp xếp
 *     responses:
 *       200:
 *         description: Lấy danh sách thành công
 */
router.get(
    '/',
    authenticateToken(['/api/v1/flashcard-sets']),
    validateDto(ListFlashcardSetQueryDto, 'query'),
    asyncHandler(flashcardController.list)
);

/**
 * @swagger
 * /api/v1/flashcard-sets/{id}:
 *   get:
 *     summary: Lấy chi tiết bộ thẻ flashcard theo ID
 *     tags:
 *       - Flashcard Sets
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID của bộ thẻ
 *     responses:
 *       200:
 *         description: Lấy thành công
 *       403:
 *         description: Không có quyền xem bộ thẻ này
 *       404:
 *         description: Không tìm thấy bộ thẻ
 */
router.get(
    '/:id',
    authenticateToken(['/api/v1/flashcard-sets/:id']),
    validateDto(FlashcardSetParamsDto, 'params'),
    asyncHandler(flashcardController.getById)
);

/**
 * @swagger
 * /api/v1/flashcard-sets/{id}/share:
 *   patch:
 *     summary: Chia sẻ bộ thẻ (public)
 *     tags:
 *       - Flashcard Sets
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Chia sẻ thành công
 */
router.patch(
    '/:id/share',
    authenticateToken([]),
    validateDto(FlashcardSetParamsDto, 'params'),
    asyncHandler(flashcardController.share)
);

/**
 * @swagger
 * /api/v1/flashcard-sets/{id}/unshare:
 *   patch:
 *     summary: Ẩn bộ thẻ (private)
 *     tags:
 *       - Flashcard Sets
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Ẩn thành công
 */
router.patch(
    '/:id/unshare',
    authenticateToken([]),
    validateDto(FlashcardSetParamsDto, 'params'),
    asyncHandler(flashcardController.unshare)
);

/**
 * @swagger
 * /api/v1/flashcard-sets:
 *   post:
 *     summary: Tạo bộ thẻ flashcard mới (kèm danh sách thẻ)
 *     tags:
 *       - Flashcard Sets
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - cards
 *             properties:
 *               title:
 *                 type: string
 *                 maxLength: 255
 *                 example: Từ vựng Tiếng Anh lớp 10
 *               description:
 *                 type: string
 *                 maxLength: 500
 *                 example: Bộ từ vựng cơ bản học kỳ 1
 *               subjectId:
 *                 type: string
 *                 format: uuid
 *                 description: ID môn học
 *               gradeLevel:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 12
 *                 example: 10
 *               isPublic:
 *                 type: boolean
 *                 default: false
 *               cards:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required:
 *                     - frontContent
 *                     - backContent
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [BASIC, MULTIPLE_CHOICE, TRUE_FALSE, FILL_IN_THE_BLANK]
 *                       default: BASIC
 *                     frontContent:
 *                       type: string
 *                       example: Apple
 *                     backContent:
 *                       type: string
 *                       example: Quả táo
 *                     frontImageUrl:
 *                       type: string
 *                       format: uri
 *                     backImageUrl:
 *                       type: string
 *                       format: uri
 *                     audioUrl:
 *                       type: string
 *                       format: uri
 *                     cardOrder:
 *                       type: integer
 *                       minimum: 0
 *     responses:
 *       200:
 *         description: Tạo bộ thẻ thành công
 *       400:
 *         description: Dữ liệu không hợp lệ
 *       401:
 *         description: Chưa đăng nhập
 */
router.post(
    '/',
    authenticateToken([]),
    validateDto(CreateFlashcardSetDto, 'body'),
    asyncHandler(flashcardController.create)
);

export default router;

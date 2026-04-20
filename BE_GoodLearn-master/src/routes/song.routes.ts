import { Router } from 'express';
import songController from '@src/controllers/song.controller';
import { validateDto } from '@src/middleware/validatation.middleware';
import {
    CreateSongDto,
    ListSongQueryDto,
    SongParamsDto,
    ListSongScoreQueryDto,
} from '@src/dtos/song.dto';
import asyncHandler from '@src/helpers/asyncHandler';
import { authenticateToken } from '@src/middleware/auth.middleware';
import { createMulterUpload } from '@src/config/multer';

const router = Router();

/**
 * @swagger
 * /api/v1/songs:
 *   get:
 *     summary: Lấy danh sách bài hát
 *     tags:
 *       - Song
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: string
 *         description: Trang hiện tại (mặc định 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: string
 *         description: Số lượng mỗi trang (mặc định 12)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Từ khóa tìm kiếm theo tiêu đề bài hát
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, title]
 *         description: Trường sắp xếp
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         description: Thứ tự sắp xếp
 *     responses:
 *       200:
 *         description: Thành công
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
 *                   example: 'Lấy danh sách bài hát thành công'
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Song'
 *                 metadata:
 *                   $ref: '#/components/schemas/PaginationMetadata'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
    '/',
    validateDto(ListSongQueryDto, 'query'),
    asyncHandler(songController.list)
);

/**
 * @swagger
 * /api/v1/songs/{id}:
 *   get:
 *     summary: Lấy thông chi tiết bài hát theo ID
 *     tags:
 *       - Song
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID của bài hát
 *     responses:
 *       200:
 *         description: Thành công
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
 *                   example: 'Lấy thông tin bài hát thành công'
 *                 data:
 *                   $ref: '#/components/schemas/Song'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
    '/:id',
    validateDto(SongParamsDto, 'params'),
    asyncHandler(songController.getById)
);

/**
 * @swagger
 * /api/v1/songs/{id}/scores:
 *   get:
 *     summary: Lấy bảng xếp hạng điểm (SongScore) của bài hát
 *     tags:
 *       - Song
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID của bài hát
 *       - in: query
 *         name: page
 *         schema:
 *           type: string
 *         description: Trang hiện tại (mặc định 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: string
 *         description: Số lượng mỗi trang (mặc định 12)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, totalScore]
 *         description: Trường sắp xếp
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         description: Thứ tự sắp xếp
 *     responses:
 *       200:
 *         description: Thành công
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
 *                   example: 'Lấy bảng xếp hạng thành công'
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/SongScore'
 *                 metadata:
 *                   $ref: '#/components/schemas/PaginationMetadata'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
    '/:id/scores',
    validateDto(SongParamsDto, 'params'),
    validateDto(ListSongScoreQueryDto, 'query'),
    asyncHandler(songController.listScores)
);

/**
 * @swagger
 * /api/v1/songs:
 *   post:
 *     summary: Tạo bài hát mới
 *     tags:
 *       - Song
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - artists
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Cơn mưa ngang qua"
 *               artists:
 *                 type: string
 *                 description: JSON array or comma-separated strings (e.g., '["Sơn Tùng M-TP"]')
 *                 example: '["Sơn Tùng M-TP"]'
 *               genre:
 *                 type: string
 *                 example: "Pop"
 *               durationSeconds:
 *                 type: string
 *                 example: "215"
 *               hasReferenceAudio:
 *                 type: string
 *                 enum: ["true", "false", "1", "0"]
 *                 example: "true"
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *                 description: Hình nền bài hát (max 1)
 *               lrc:
 *                 type: string
 *                 format: binary
 *                 description: File lyric .lrc (max 1)
 *               audio_original:
 *                 type: string
 *                 format: binary
 *                 description: File audio gốc (max 1)
 *               audio_karaoke:
 *                 type: string
 *                 format: binary
 *                 description: File audio karaoke (max 1)
 *     responses:
 *       200:
 *         description: Tạo bài hát thành công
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
 *                   example: 'Tạo bài hát thành công'
 *                 data:
 *                   $ref: '#/components/schemas/Song'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post(
    '/',
    authenticateToken([]),
    createMulterUpload({
        fileSize: 100 * 1024 * 1024,
        allowedTypes: [
            'audio/wav',
            'audio/mpeg',
            'audio/mp3',
            'audio/m4a',
            'audio/x-m4a',
            'audio/mp4',
            'text/plain',
            'application/octet-stream',
            'image/png',
            'image/jpeg',
            'image/jpg',
        ],
    }).fields([
        { name: 'thumbnail', maxCount: 1 },
        { name: 'lrc', maxCount: 1 },
        { name: 'audio_original', maxCount: 1 },
        { name: 'audio_karaoke', maxCount: 1 },
    ]),
    validateDto(CreateSongDto, 'body'),
    asyncHandler(songController.create)
);

/**
 * @swagger
 * /api/v1/songs/{id}/score:
 *   post:
 *     summary: Chấm điểm giọng hát
 *     tags:
 *       - Song
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID của bài hát
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - audio
 *             properties:
 *               audio:
 *                 type: string
 *                 format: binary
 *                 description: File audio giọng hát
 *     responses:
 *       200:
 *         description: Chấm điểm thành công
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post(
    '/:id/score',
    authenticateToken([]),
    createMulterUpload({
        fileSize: 100 * 1024 * 1024,
        allowedTypes: [
            'audio/webm',
            'audio/ogg',
            'audio/wav',
            'audio/mpeg',
            'audio/mp3',
            'audio/mp4',
            'audio/m4a',
            'audio/x-m4a',
        ],
    }).single('audio'),
    validateDto(SongParamsDto, 'params'),
    asyncHandler(songController.scoreVoice)
);

/**
 * @swagger
 * /api/v1/songs/scores/webhook/scoring-result:
 *   post:
 *     summary: Webhook nhận kết quả chấm điểm từ Python
 *     tags:
 *       - Song
 *     responses:
 *       200:
 *         description: Thành công
 */
router.post(
    '/scores/webhook/scoring-result',
    asyncHandler(songController.webhookScoringResult)
);

/**
 * @swagger
 * /api/v1/songs/scores/{scoreId}/status:
 *   get:
 *     summary: Lấy trạng thái chấm điểm
 *     tags:
 *       - Song
 *     parameters:
 *       - in: path
 *         name: scoreId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Thành công
 */
router.get(
    '/scores/:scoreId/status',
    asyncHandler(songController.getScoreStatus as any)
);

export default router;

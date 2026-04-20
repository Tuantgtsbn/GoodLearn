import { Router } from 'express';
import videoController from '@src/controllers/video.controller';
import { validateDto } from '@src/middleware/validatation.middleware';
import { ListVideoQueryDto, VideoParamsDto } from '@src/dtos/video.dto';
import asyncHandler from '@src/helpers/asyncHandler';
import { authenticateToken } from '@src/middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/v1/videos/{id}/share:
 *   patch:
 *     summary: Chia sẻ video (public)
 *     tags:
 *       - Video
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
    validateDto(VideoParamsDto, 'params'),
    asyncHandler(videoController.share)
);

/**
 * @swagger
 * /api/v1/videos/{id}/unshare:
 *   patch:
 *     summary: Ẩn video (private)
 *     tags:
 *       - Video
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
    validateDto(VideoParamsDto, 'params'),
    asyncHandler(videoController.unshare)
);

router.get(
    '/',
    authenticateToken(['/api/v1/videos']),
    validateDto(ListVideoQueryDto, 'query'),
    asyncHandler(videoController.list)
);

router.get(
    '/:id',
    authenticateToken(['/api/v1/videos/:id']),
    validateDto(VideoParamsDto, 'params'),
    asyncHandler(videoController.getById)
);

export default router;

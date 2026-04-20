import { Router } from 'express';
import subjectController from '@src/controllers/subject.controller';

/**
 * @swagger
 * /api/v1/subjects:
 *   get:
 *     summary: Lấy danh sách môn học
 *     description: Lấy danh sách môn học với phân trang và lọc tùy chọn.
 *     tags:
 *       - Subject
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Trang hiện tại (pagination)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Số bản ghi mỗi trang
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Từ khóa tìm kiếm theo tên môn học
 *     responses:
 *       200:
 *         description: Lấy danh sách môn học thành công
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
 *                   example: "Lấy danh sách môn học thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     items:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: "5f8f8c44-4b13-11eb-ae93-0242ac130002"
 *                           name:
 *                             type: string
 *                             example: "Toán"
 *                     meta:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 10
 *                         total:
 *                           type: integer
 *                           example: 35
 */
const router = Router();

router.get('/', subjectController.getListSubjects);

export default router;

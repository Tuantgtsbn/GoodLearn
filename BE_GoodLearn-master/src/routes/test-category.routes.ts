import { Router } from 'express';
import testCategoryController from '@src/controllers/test-category.controller';

/**
 * @swagger
 * /api/v1/test-categories:
 *   get:
 *     summary: Lấy danh sách danh mục kiểm tra
 *     description: Lấy danh sách các danh mục kiểm tra (quiz/test) theo phân trang và tìm kiếm
 *     tags:
 *       - TestCategory
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Trang hiện tại
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Số phần tử 1 trang
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Từ khóa tìm kiếm tên danh mục
 *     responses:
 *       200:
 *         description: Lấy danh mục kiểm tra thành công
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
 *                   example: "Lấy danh sách danh mục kiểm tra thành công"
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
 *                             example: "Thi giữa kỳ"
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
 *                           example: 12
 */
const router = Router();

router.get('/', testCategoryController.getListTestCategories);

export default router;

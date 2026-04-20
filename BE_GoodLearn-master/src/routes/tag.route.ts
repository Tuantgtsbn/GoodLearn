import { Router } from 'express';
import tagController from '@src/controllers/tag.controller';
import { validateDto as validate } from '@src/middleware/validatation.middleware';
import {
    AddTagDto,
    UpdateTagDto,
    GetTagsDto,
    GetTagByIdDto,
    GetTagBySlugDto,
} from '@src/dtos/tag.dto';
import {
    authenticateToken as authenticate,
    checkRole as authorize,
} from '@src/middleware/auth.middleware';
import asyncHandler from '@src/helpers/asyncHandler';

const router = Router();

/**
 * @swagger
 * /api/v1/tags:
 *   post:
 *     summary: Create a new tag
 *     tags: [Tag]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: "JavaScript"
 *     responses:
 *       '200':
 *         description: Tag created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Tag'
 *       '400':
 *         description: Bad request
 *       '401':
 *         description: Unauthorized
 */
router.post(
    '/',
    authenticate(),
    authorize(['admin']),
    validate(AddTagDto),
    asyncHandler(tagController.createTag)
);

/**
 * @swagger
 * /api/v1/tags:
 *   get:
 *     summary: Get all tags
 *     tags: [Tag]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: string
 *         default: '1'
 *       - in: query
 *         name: limit
 *         schema:
 *           type: string
 *         default: '10'
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, createdAt, updatedAt]
 *         default: 'name'
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         default: 'asc'
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Tags retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Tag'
 *                 metadata:
 *                   $ref: '#/components/schemas/PaginationMetadata'
 */
router.get(
    '/',
    validate(GetTagsDto, 'query'),
    asyncHandler(tagController.getTags)
);

/**
 * @swagger
 * /api/v1/tags/{id}:
 *   get:
 *     summary: Get a tag by ID
 *     tags: [Tag]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       '200':
 *         description: Tag retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Tag'
 *       '404':
 *         description: Tag not found
 */
router.get(
    '/:id',
    validate(GetTagByIdDto, 'params'),
    asyncHandler(tagController.getTagById as any)
);

/**
 * @swagger
 * /api/v1/tags/slug/{slug}:
 *   get:
 *     summary: Get a tag by slug
 *     tags: [Tag]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Tag retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Tag'
 *       '404':
 *         description: Tag not found
 */
router.get(
    '/slug/:slug',
    validate(GetTagBySlugDto, 'params'),
    asyncHandler(tagController.getTagBySlug as any)
);

/**
 * @swagger
 * /api/v1/tags/{id}:
 *   patch:
 *     summary: Update a tag
 *     tags: [Tag]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       '200':
 *         description: Tag updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Tag'
 *       '400':
 *         description: Bad request
 *       '401':
 *         description: Unauthorized
 *       '404':
 *         description: Tag not found
 */
router.patch(
    '/:id',
    authenticate(),
    authorize(['admin']),
    validate(GetTagByIdDto, 'params'),
    validate(UpdateTagDto.partial()),
    asyncHandler(tagController.updateTag as any)
);

/**
 * @swagger
 * /api/v1/tags/{id}:
 *   delete:
 *     summary: Delete a tag
 *     tags: [Tag]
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
 *       '200':
 *         description: Tag deleted successfully
 *       '400':
 *         description: Bad request (tag has associated articles)
 *       '401':
 *         description: Unauthorized
 *       '404':
 *         description: Tag not found
 */
router.delete(
    '/:id',
    authenticate(),
    authorize(['admin']),
    validate(GetTagByIdDto, 'params'),
    asyncHandler(tagController.deleteTag as any)
);

export default router;

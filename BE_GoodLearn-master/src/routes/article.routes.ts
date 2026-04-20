import { Router } from 'express';
import articleController from '@src/controllers/article.controller';
import { validateDto } from '@src/middleware/validatation.middleware';
import {
    GetArticleByIdDto,
    GetArticleBySlugDto,
    getArticlesByCategoryQueryDto,
    getArticlesDto,
    getFeaturedArticlesDto,
    getMostViewedArticlesDto,
    getRelatedArticlesDto,
    CreateArticleDto,
    UpdateArticleDto,
    DeleteArticleDto,
} from '@src/dtos/article.dto';
import asyncHandler from '@src/helpers/asyncHandler';
import { authenticateToken, checkRole } from '@src/middleware/auth.middleware';
import upload from '@src/config/multer';

const router = Router();

// ==================== PUBLIC ENDPOINTS ====================

/**
 * @swagger
 * /api/v1/articles:
 *   get:
 *     summary: Get all articles
 *     description: Retrieve articles with pagination, filtering, and search
 *     tags: [Articles]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1, minimum: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1 }
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [title, createdAt, updatedAt, viewCount, publishedAt]
 *           default: createdAt
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc], default: desc }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: categoryId
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: authorId
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: assigneeId
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, pending_review, published, rejected, reedited]
 *     responses:
 *       200:
 *         description: Articles retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Articles retrieved successfully }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ArticleBrief'
 *                 metadata:
 *                   $ref: '#/components/schemas/PaginationMetadata'
 */
router.get(
    '/',
    validateDto(getArticlesDto, 'query'),
    asyncHandler(articleController.getArticles as any)
);

/**
 * @swagger
 * /api/v1/articles/featured:
 *   get:
 *     summary: Get featured articles
 *     description: Retrieve featured published articles based on view count
 *     tags: [Articles]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: string, default: "1" }
 *       - in: query
 *         name: limit
 *         schema: { type: string, default: "10" }
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [viewCount, createdAt, publishedAt, title]
 *           default: viewCount
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc], default: desc }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: categoryId
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: slug
 *         schema: { type: string }
 *         description: Filter by category slug
 *       - in: query
 *         name: featured
 *         schema:
 *           type: string
 *           enum: ["true", "false", "1", "0"]
 *           default: "true"
 *         description: Filter featured status (transforms to boolean)
 *       - in: query
 *         name: minViews
 *         schema: { type: string, default: "1" }
 *     responses:
 *       200:
 *         description: Featured articles retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Featured articles retrieved successfully }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ArticleBrief'
 *                 metadata:
 *                   $ref: '#/components/schemas/PaginationMetadata'
 *       404:
 *         description: No featured articles found
 */
router.get(
    '/featured',
    validateDto(getFeaturedArticlesDto, 'query'),
    asyncHandler(articleController.getFeaturedArticles as any)
);

/**
 * @swagger
 * /api/v1/articles/latest-by-categories:
 *   get:
 *     summary: Get latest articles from all categories
 *     description: Retrieve the latest published article from each category
 *     tags: [Articles]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: string, default: "1" }
 *       - in: query
 *         name: limit
 *         schema: { type: string, default: "10" }
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, createdAt, updatedAt]
 *           default: name
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc], default: asc }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Search category name/description
 *     responses:
 *       200:
 *         description: Latest articles retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Latest articles by all categories retrieved successfully }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CategoryWithArticles'
 *                 metadata:
 *                   $ref: '#/components/schemas/PaginationMetadata'
 *       404:
 *         description: No latest articles found
 */
router.get(
    '/latest-by-categories',
    validateDto(getArticlesByCategoryQueryDto, 'query'),
    asyncHandler(articleController.getLatestArticlesByAllCategories as any)
);

/**
 * @swagger
 * /api/v1/articles/most-viewed-by-categories:
 *   get:
 *     summary: Get most viewed article from each category
 *     tags: [Articles]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: string, default: "1" }
 *       - in: query
 *         name: limit
 *         schema: { type: string, default: "10" }
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, createdAt, updatedAt]
 *           default: name
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc], default: asc }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: minViews
 *         schema: { type: string, default: "0" }
 *     responses:
 *       200:
 *         description: Most viewed articles retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Most viewed articles by all categories retrieved successfully }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CategoryWithArticles'
 *                 metadata:
 *                   $ref: '#/components/schemas/PaginationMetadata'
 *       404:
 *         description: No most viewed articles found
 */
router.get(
    '/most-viewed-by-categories',
    validateDto(getMostViewedArticlesDto, 'query'),
    asyncHandler(articleController.getMostViewedArticlesByAllCategory as any)
);

/**
 * @swagger
 * /api/v1/articles/related:
 *   get:
 *     summary: Get related articles
 *     description: Retrieve published articles in the same category, excluding the given article
 *     tags: [Articles]
 *     parameters:
 *       - in: query
 *         name: articleId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100 }
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, createdAt, updatedAt]
 *           default: createdAt
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc], default: desc }
 *     responses:
 *       200:
 *         description: Related articles retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Related articles retrieved successfully }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ArticleBrief'
 *                 metadata:
 *                   $ref: '#/components/schemas/PaginationMetadata'
 *       400:
 *         description: Invalid article ID
 */
router.get(
    '/related',
    validateDto(getRelatedArticlesDto, 'query'),
    asyncHandler(articleController.getRelatedArticles as any)
);

/**
 * @swagger
 * /api/v1/articles/{id}:
 *   get:
 *     summary: Get article by ID
 *     description: Retrieve a single article by ID and increment view count
 *     tags: [Articles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Article retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Article retrieved successfully }
 *                 data:
 *                   $ref: '#/components/schemas/Article'
 *       404:
 *         description: Article not found
 */
router.get(
    '/:id',
    validateDto(GetArticleByIdDto, 'params'),
    asyncHandler(articleController.getArticleById as any)
);

/**
 * @swagger
 * /api/v1/articles/slug/{slug}:
 *   get:
 *     summary: Get article by slug
 *     description: Retrieve a single article by slug and increment view count
 *     tags: [Articles]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Article retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Article retrieved successfully }
 *                 data:
 *                   $ref: '#/components/schemas/Article'
 *       404:
 *         description: Article not found
 */
router.get(
    '/slug/:slug',
    validateDto(GetArticleBySlugDto, 'params'),
    asyncHandler(articleController.getArticleBySlug as any)
);

// ==================== ADMIN ENDPOINTS ====================

/**
 * @swagger
 * /api/v1/articles:
 *   post:
 *     summary: Create a new article
 *     description: |
 *       Create a new article with optional file uploads (thumbnail + images).
 *       Files are uploaded to MinIO storage.
 *     tags: [Articles]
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
 *               - content
 *               - categoryId
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 3
 *                 example: "Bài viết mới"
 *               content:
 *                 type: string
 *                 minLength: 10
 *                 example: "Nội dung bài viết..."
 *               summary:
 *                 type: string
 *                 example: "Tóm tắt bài viết"
 *               slug:
 *                 type: string
 *                 example: "bai-viet-moi"
 *               categoryId:
 *                 type: string
 *                 format: uuid
 *               tagIds:
 *                 type: string
 *                 description: JSON array or comma-separated UUIDs (e.g., '["uuid1","uuid2"]' or 'uuid1,uuid2')
 *                 example: '["550e8400-e29b-41d4-a716-446655440000","7c9e6679-7425-40de-944b-e07fc1f90ae7"]'
 *               authorId:
 *                 type: string
 *                 format: uuid
 *                 description: Author ID (optional, defaults to current user)
 *               status:
 *                 type: string
 *                 enum: [draft, pending_review, published, rejected, reedited]
 *                 default: draft
 *               featured:
 *                 type: string
 *                 enum: ["true", "false", "1", "0"]
 *                 default: "false"
 *               publishedAt:
 *                 type: string
 *                 description: Publication date (ISO 8601 format) or "now"
 *                 example: "2024-01-01T00:00:00Z"
 *               extras:
 *                 type: string
 *                 description: JSON string of additional metadata
 *               toc:
 *                 type: string
 *                 description: JSON string of table of contents
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *                 description: Thumbnail image (max 1 file)
 *               images:
 *                 type: array
 *                 items: { type: string, format: binary }
 *                 maxItems: 10
 *                 description: Content images (max 10 files)
 *     responses:
 *       200:
 *         description: Article created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Article created successfully }
 *                 data:
 *                   $ref: '#/components/schemas/Article'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: Category not found
 */
router.post(
    '/',
    authenticateToken(),
    checkRole(['admin']),
    upload.fields([
        { name: 'thumbnail', maxCount: 1 },
        { name: 'images', maxCount: 10 },
    ]),
    validateDto(CreateArticleDto, 'body'),
    asyncHandler(articleController.createArticle)
);

/**
 * @swagger
 * /api/v1/articles/{id}:
 *   patch:
 *     summary: Update an article
 *     description: |
 *       Update an existing article. Admin only.
 *
 *       **Tag Sync Logic:**
 *       - `tagIds` is the NEW complete list of tag IDs
 *       - Backend automatically compares with existing tags
 *       - Only adds/removes the difference (smart sync)
 *       - If `tagIds` is not provided, existing tags are kept unchanged
 *
 *       **File Upload:**
 *       - New files are added in addition to existing ones
 *       - Old files are NOT deleted when new ones are uploaded
 *     tags: [Articles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 3
 *                 example: "Updated Title"
 *               content:
 *                 type: string
 *                 example: "Updated content..."
 *               summary: { type: string }
 *               slug: { type: string }
 *               categoryId: { type: string, format: uuid }
 *               tagIds:
 *                 type: string
 *                 description: Complete NEW list of tag IDs (sync operation). JSON array or comma-separated UUIDs
 *                 example: '["550e8400-e29b-41d4-a716-446655440000","7c9e6679-7425-40de-944b-e07fc1f90ae7"]'
 *               status:
 *                 type: string
 *                 enum: [draft, pending_review, published, rejected, reedited]
 *               featured:
 *                 type: string
 *                 enum: ["true", "false", "1", "0"]
 *               extras: { type: string, description: JSON string }
 *               toc: { type: string, description: JSON string }
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *                 description: New thumbnail image
 *               images:
 *                 type: array
 *                 items: { type: string, format: binary }
 *                 description: New content images
 *     responses:
 *       200:
 *         description: Article updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Article updated successfully }
 *                 data:
 *                   $ref: '#/components/schemas/Article'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Article or Category not found
 */
router.patch(
    '/:id',
    authenticateToken(),
    checkRole(['admin']),
    upload.fields([
        { name: 'thumbnail', maxCount: 1 },
        { name: 'images', maxCount: 10 },
    ]),
    validateDto(GetArticleByIdDto, 'params'),
    validateDto(UpdateArticleDto, 'body'),
    asyncHandler(articleController.updateArticle)
);

/**
 * @swagger
 * /api/v1/articles/{id}:
 *   delete:
 *     summary: Delete an article
 *     description: Delete an article (Admin only)
 *     tags: [Articles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Article deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Article not found
 */
router.delete(
    '/:id',
    authenticateToken(),
    checkRole(['admin']),
    validateDto(DeleteArticleDto, 'params'),
    asyncHandler(articleController.deleteArticle)
);

// ==================== ARTICLE REVIEW WORKFLOW ====================

/**
 * @swagger
 * /api/v1/articles/send-for-review/{id}:
 *   post:
 *     summary: Send article for review
 *     description: |
 *       Send an article to the review queue.
 *       - Only Admins and Doctors can perform this action
 *       - Article must be in draft or reedited status
 *       - Status changes to "pending_review"
 *     tags: [Articles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Article sent for review successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Article sent for review successfully }
 *                 data:
 *                   $ref: '#/components/schemas/Article'
 *       400:
 *         description: Article already published or pending review
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Article not found
 */
router.post(
    '/send-for-review/:id',
    authenticateToken(),
    checkRole(['admin', 'doctor']),
    asyncHandler(articleController.sendArticleForReview as any)
);

/**
 * @swagger
 * /api/v1/articles/review/reject/{id}:
 *   post:
 *     summary: Reject article review
 *     description: |
 *       Reject an article pending review with a rejection reason.
 *       - Status changes to "rejected"
 *       - Reason is stored in reasonReject field
 *     tags: [Articles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 example: "Nội dung không phù hợp, cần chỉnh sửa lại"
 *     responses:
 *       200:
 *         description: Article review rejected successfully
 *       400:
 *         description: Article not pending review
 *       404:
 *         description: Article not found
 */
router.post(
    '/review/reject/:id',
    authenticateToken(),
    checkRole(['admin', 'doctor']),
    asyncHandler(articleController.rejectArticleReview as any)
);

/**
 * @swagger
 * /api/v1/articles/review/approve/{id}:
 *   post:
 *     summary: Approve article review
 *     description: |
 *       Approve a pending review article.
 *       - Status changes to "published"
 *       - publishedAt is set to current time
 *     tags: [Articles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Article review approved successfully
 *       400:
 *         description: Article not pending review
 *       404:
 *         description: Article not found
 */
router.post(
    '/review/approve/:id',
    authenticateToken(),
    checkRole(['admin', 'doctor']),
    asyncHandler(articleController.approvalArticleReview as any)
);

/**
 * @swagger
 * /api/v1/articles/request-edit/{id}:
 *   post:
 *     summary: Request article edit
 *     description: |
 *       Assign an admin user to edit a published article.
 *       - Article must be in "published" status
 *       - Status changes to "reedited"
 *       - assigneeId is set to the assigned user
 *     tags: [Articles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - assigneeId
 *             properties:
 *               assigneeId:
 *                 type: string
 *                 format: uuid
 *                 description: User ID of the admin to assign
 *     responses:
 *       200:
 *         description: Article edit requested successfully
 *       400:
 *         description: Article not published or assignee invalid
 *       404:
 *         description: Article or User not found
 */
router.post(
    '/request-edit/:id',
    authenticateToken(),
    checkRole(['admin', 'doctor']),
    asyncHandler(articleController.requestEditArticle as any)
);

export default router;

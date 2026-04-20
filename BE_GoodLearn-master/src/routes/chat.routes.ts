import { Router } from 'express';
import chatController from '@src/controllers/chat.controller';
import { authenticateToken } from '@src/middleware/auth.middleware';
import { validateDto } from '@src/middleware/validatation.middleware';
import asyncHandler from '@src/helpers/asyncHandler';
import {
    ChatConversationParamsDto,
    ChatMessageParamsDto,
    ChatStreamRequestDto,
    ListChatConversationQueryDto,
    ListChatMessageQueryDto,
    UpdateChatMessageLikeDto,
} from '@src/dtos/chat.dto';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Chat
 *   description: API chat text-to-text
 */

/**
 * @swagger
 * /api/v1/chat/conversations:
 *   get:
 *     summary: Lấy danh sách cuộc hội thoại của người dùng hiện tại
 *     tags:
 *       - Chat
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: string
 *           default: "1"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: string
 *           default: "20"
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, updatedAt, title]
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Thành công
 */
router.get(
    '/conversations',
    authenticateToken([]),
    validateDto(ListChatConversationQueryDto, 'query'),
    asyncHandler(chatController.listConversations)
);

/**
 * @swagger
 * /api/v1/chat/conversations/{conversationId}/messages:
 *   get:
 *     summary: Lấy danh sách tin nhắn của một cuộc hội thoại
 *     tags:
 *       - Chat
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: string
 *           default: "1"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: string
 *           default: "30"
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *       - in: query
 *         name: includeToolMessages
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Trả cả message role tool nếu cần debug timeline/pipeline
 *     responses:
 *       200:
 *         description: Thành công
 */
router.get(
    '/conversations/:conversationId/messages',
    authenticateToken([]),
    validateDto(ChatConversationParamsDto, 'params'),
    validateDto(ListChatMessageQueryDto, 'query'),
    asyncHandler(chatController.listMessages)
);

/**
 * @swagger
 * /api/v1/chat/conversations/{conversationId}/events:
 *   get:
 *     summary: Stream sự kiện tiến trình tool theo conversation (SSE)
 *     tags:
 *       - Chat
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Stream SSE thành công
 */
router.get(
    '/conversations/:conversationId/events',
    authenticateToken([]),
    validateDto(ChatConversationParamsDto, 'params'),
    asyncHandler(chatController.streamConversationEvents)
);

/**
 * @swagger
 * /api/v1/chat/messages/{messageId}/like:
 *   patch:
 *     summary: Cập nhật trạng thái like/dislike của tin nhắn assistant
 *     tags:
 *       - Chat
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: messageId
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
 *             required: [like]
 *             properties:
 *               like:
 *                 type: boolean
 *                 nullable: true
 *                 description: true = like, false = dislike, null = bỏ đánh giá
 *     responses:
 *       200:
 *         description: Thành công
 */
router.patch(
    '/messages/:messageId/like',
    authenticateToken([]),
    validateDto(ChatMessageParamsDto, 'params'),
    validateDto(UpdateChatMessageLikeDto, 'body'),
    asyncHandler(chatController.updateLike)
);

/**
 * @swagger
 * /api/v1/chat/stream:
 *   post:
 *     summary: Chat text-to-text streaming qua OpenRouter (SSE)
 *     tags:
 *       - Chat
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message]
 *             properties:
 *               conversationId:
 *                 type: string
 *               message:
 *                 type: string
 *               model:
 *                 type: string
 *               temperature:
 *                 type: number
 *               maxTokens:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Stream SSE thành công
 */
router.post(
    '/stream',
    authenticateToken([]),
    validateDto(ChatStreamRequestDto, 'body'),
    asyncHandler(chatController.stream)
);

export default router;

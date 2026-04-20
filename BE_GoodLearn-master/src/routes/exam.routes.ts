import { Router } from 'express';
import examController from '@src/controllers/exam.controller';
import { authenticateToken } from '@src/middleware/auth.middleware';
import { validateDto } from '@src/middleware/validatation.middleware';
import {
    GetExamAttemptParamsDto,
    GetExamLeaderboardParamsDto,
    ListExamsQueryDto,
    SaveExamAnswerDto,
    StartExamDto,
    SubmitExamDto,
} from '@src/dtos/exam.dto';
import { GetAttemptResultParamsDto } from '@src/dtos/exam-result.dto';
import asyncHandler from '@src/helpers/asyncHandler';

const router = Router();

/**
 * @swagger
 * /api/v1/exams:
 *   get:
 *     summary: Lấy danh sách đề thi
 *     description: |
 *       Lấy danh sách đề thi có hỗ trợ tìm kiếm, lọc và phân trang.
 *       - Mặc định chỉ trả về đề công khai (`isPublic = true`) nếu không truyền tham số `isPublic`.
 *       - Tìm kiếm theo tiêu đề và mô tả đề thi.
 *     tags:
 *       - Exam
 *     parameters:
 *       - name: page
 *         in: query
 *         description: Trang hiện tại (bắt đầu từ 1)
 *         schema:
 *           type: string
 *           example: '1'
 *       - name: limit
 *         in: query
 *         description: Số bản ghi mỗi trang
 *         schema:
 *           type: string
 *           example: '12'
 *       - name: sortBy
 *         in: query
 *         description: Trường sắp xếp
 *         schema:
 *           type: string
 *           enum: [createdAt, updatedAt, title, totalAttempts, totalCompletions, averageScore]
 *           example: createdAt
 *       - name: sortOrder
 *         in: query
 *         description: Thứ tự sắp xếp
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           example: desc
 *       - name: search
 *         in: query
 *         description: Từ khóa tìm kiếm theo tiêu đề/mô tả
 *         schema:
 *           type: string
 *           example: toan hoc lop 10
 *       - name: subjectId
 *         in: query
 *         description: Lọc theo môn học
 *         schema:
 *           type: string
 *           format: uuid
 *       - name: testCategoryId
 *         in: query
 *         description: Lọc theo danh mục bài thi
 *         schema:
 *           type: string
 *           format: uuid
 *       - name: gradeLevel
 *         in: query
 *         description: Lọc theo khối lớp (1-12)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *           example: 10
 *       - name: isPublic
 *         in: query
 *         description: Lọc đề công khai
 *         schema:
 *           type: boolean
 *           example: true
 *       - name: isFeatured
 *         in: query
 *         description: Lọc đề nổi bật
 *         schema:
 *           type: boolean
 *           example: false
 *       - name: isOfSystem
 *         in: query
 *         description: Lọc đề hệ thống
 *         schema:
 *           type: boolean
 *           example: true
 *     responses:
 *       200:
 *         description: Lấy danh sách đề thi thành công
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
 *                   example: Lấy danh sách đề thi thành công
 *                 code:
 *                   type: string
 *                   example: '10000'
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       title:
 *                         type: string
 *                       description:
 *                         type: string
 *                         nullable: true
 *                       gradeLevel:
 *                         type: integer
 *                         nullable: true
 *                       timeLimit:
 *                         type: integer
 *                         nullable: true
 *                         description: Thời gian làm bài (giây)
 *                       passingScorePercentage:
 *                         type: integer
 *                         nullable: true
 *                       pointsToComplete:
 *                         type: integer
 *                       pointsToEarn:
 *                         type: integer
 *                       isPublic:
 *                         type: boolean
 *                       isFeatured:
 *                         type: boolean
 *                       isOfSystem:
 *                         type: boolean
 *                       totalAttempts:
 *                         type: integer
 *                       totalCompletions:
 *                         type: integer
 *                       averageScore:
 *                         type: number
 *                         format: float
 *                       questionCount:
 *                         type: integer
 *                       attemptCount:
 *                         type: integer
 *                       subject:
 *                         type: object
 *                         nullable: true
 *                         properties:
 *                           subjectId:
 *                             type: string
 *                             format: uuid
 *                           subjectName:
 *                             type: string
 *                           subjectCode:
 *                             type: string
 *                       testCategory:
 *                         type: object
 *                         nullable: true
 *                         properties:
 *                           categoryId:
 *                             type: string
 *                             format: uuid
 *                           categoryName:
 *                             type: string
 *                           categoryCode:
 *                             type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                 metadata:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 12
 *                     totalItems:
 *                       type: integer
 *                       example: 120
 *                     totalPages:
 *                       type: integer
 *                       example: 10
 *                     hasNext:
 *                       type: boolean
 *                       example: true
 *                     hasPrev:
 *                       type: boolean
 *                       example: false
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
    '/',
    validateDto(ListExamsQueryDto, 'query'),
    asyncHandler(examController.listExams)
);

/**
 * @swagger
 * /api/v1/exams/start:
 *   post:
 *     summary: Bắt đầu làm bài thi
 *     description: |
 *       Tạo lượt làm bài mới cho người dùng hoặc trả về lượt đang làm dở để tiếp tục.
 *     tags:
 *       - Exam
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quizId
 *             properties:
 *               quizId:
 *                 type: string
 *                 format: uuid
 *                 example: a7a3552f-56f2-46f2-89ca-5168c36fe390
 *     responses:
 *       200:
 *         description: Bắt đầu hoặc tiếp tục làm bài thành công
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
 *                   example: Bắt đầu làm bài thành công
 *                 code:
 *                   type: string
 *                   example: '10000'
 *                 data:
 *                   type: object
 *                   properties:
 *                     attemptId:
 *                       type: string
 *                       format: uuid
 *                     quizId:
 *                       type: string
 *                       format: uuid
 *                     durationSeconds:
 *                       type: integer
 *                       nullable: true
 *                     startedAt:
 *                       type: string
 *                       format: date-time
 *                     timeLeftSeconds:
 *                       type: integer
 *                       nullable: true
 *                     resumed:
 *                       type: boolean
 *                     answers:
 *                       type: object
 *                       additionalProperties:
 *                         type: array
 *                         items:
 *                           type: string
 *                     questions:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             format: uuid
 *                           questionTitle:
 *                             type: string
 *                           questionText:
 *                             type: string
 *                           questionType:
 *                             type: string
 *                           questionImageUrl:
 *                             type: string
 *                             nullable: true
 *                           points:
 *                             type: integer
 *                           questionOrder:
 *                             type: integer
 *                           answerOptions:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 id:
 *                                   type: string
 *                                   format: uuid
 *                                 optionLabel:
 *                                   type: string
 *                                 optionText:
 *                                   type: string
 *                                 optionImageUrl:
 *                                   type: string
 *                                   nullable: true
 *                                 optionOrder:
 *                                   type: integer
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post(
    '/start',
    authenticateToken(),
    validateDto(StartExamDto, 'body'),
    asyncHandler(examController.startExam)
);

/**
 * @swagger
 * /api/v1/exams/answer:
 *   post:
 *     summary: Lưu đáp án câu hỏi
 *     description: |
 *       Lưu hoặc cập nhật đáp án theo cơ chế idempotent trên cặp (`attemptId`, `questionId`).
 *       Có thể truyền `selectedOptions` hoặc `answer`.
 *     tags:
 *       - Exam
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - attemptId
 *               - questionId
 *             properties:
 *               attemptId:
 *                 type: string
 *                 format: uuid
 *               questionId:
 *                 type: string
 *                 format: uuid
 *               selectedOptions:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [A, C]
 *               answer:
 *                 oneOf:
 *                   - type: string
 *                     example: A
 *                   - type: array
 *                     items:
 *                       type: string
 *                     example: [A, C]
 *     responses:
 *       200:
 *         description: Lưu đáp án thành công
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
 *                   example: Lưu đáp án thành công
 *                 code:
 *                   type: string
 *                   example: '10000'
 *                 data:
 *                   type: object
 *                   properties:
 *                     attemptId:
 *                       type: string
 *                       format: uuid
 *                     questionId:
 *                       type: string
 *                       format: uuid
 *                     selectedOptions:
 *                       type: array
 *                       items:
 *                         type: string
 *                     answeredAt:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     cleared:
 *                       type: boolean
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post(
    '/answer',
    authenticateToken(),
    validateDto(SaveExamAnswerDto, 'body'),
    asyncHandler(examController.saveAnswer)
);

/**
 * @swagger
 * /api/v1/exams/submit:
 *   post:
 *     summary: Nộp bài thi
 *     description: |
 *       Nộp bài và chấm điểm. API có xử lý idempotent cho trường hợp submit nhiều lần.
 *     tags:
 *       - Exam
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - attemptId
 *             properties:
 *               attemptId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       200:
 *         description: Nộp bài thành công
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
 *                   example: Nộp bài thành công
 *                 code:
 *                   type: string
 *                   example: '10000'
 *                 data:
 *                   type: object
 *                   properties:
 *                     attemptId:
 *                       type: string
 *                       format: uuid
 *                     alreadySubmitted:
 *                       type: boolean
 *                     score:
 *                       type: number
 *                       format: float
 *                     maxScore:
 *                       type: integer
 *                     rawPoints:
 *                       type: integer
 *                     isPassed:
 *                       type: boolean
 *                       nullable: true
 *                     pointsEarned:
 *                       type: integer
 *                       nullable: true
 *                     completedAt:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     timeSpentSeconds:
 *                       type: integer
 *                       nullable: true
 *                     autoSubmitted:
 *                       type: boolean
 *                       nullable: true
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post(
    '/submit',
    authenticateToken(),
    validateDto(SubmitExamDto, 'body'),
    asyncHandler(examController.submitExam)
);

/**
 * @swagger
 * /api/v1/exams/attempt/{attemptId}:
 *   get:
 *     summary: Lấy chi tiết lượt làm bài
 *     description: |
 *       Trả về chi tiết lượt làm bài để resume khi reload hoặc mở lại trang làm bài.
 *     tags:
 *       - Exam
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: attemptId
 *         in: path
 *         required: true
 *         description: ID lượt làm bài
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lấy chi tiết lượt làm bài thành công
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
 *                   example: Lấy chi tiết lượt làm bài thành công
 *                 code:
 *                   type: string
 *                   example: '10000'
 *                 data:
 *                   type: object
 *                   properties:
 *                     attemptId:
 *                       type: string
 *                       format: uuid
 *                     quizId:
 *                       type: string
 *                       format: uuid
 *                     startedAt:
 *                       type: string
 *                       format: date-time
 *                     completedAt:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     durationSeconds:
 *                       type: integer
 *                       nullable: true
 *                     timeLeftSeconds:
 *                       type: integer
 *                       nullable: true
 *                     isCompleted:
 *                       type: boolean
 *                     isExpired:
 *                       type: boolean
 *                     answers:
 *                       type: object
 *                       additionalProperties:
 *                         type: array
 *                         items:
 *                           type: string
 *                     questions:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             format: uuid
 *                           questionTitle:
 *                             type: string
 *                           questionText:
 *                             type: string
 *                           questionType:
 *                             type: string
 *                           questionImageUrl:
 *                             type: string
 *                             nullable: true
 *                           points:
 *                             type: integer
 *                           questionOrder:
 *                             type: integer
 *                           answerOptions:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 id:
 *                                   type: string
 *                                   format: uuid
 *                                 optionLabel:
 *                                   type: string
 *                                 optionText:
 *                                   type: string
 *                                 optionImageUrl:
 *                                   type: string
 *                                   nullable: true
 *                                 optionOrder:
 *                                   type: integer
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
    '/attempt/:attemptId',
    authenticateToken(),
    validateDto(GetExamAttemptParamsDto, 'params'),
    asyncHandler(examController.getAttemptDetail)
);

/**
 * @swagger
 * /api/v1/exams/{quizId}/leaderboard:
 *   get:
 *     summary: Lấy bảng xếp hạng bài thi
 *     description: |
 *       Trả về top 20 người có điểm cao nhất của đề thi và thứ hạng của người dùng hiện tại.
 *       Mỗi dòng xếp hạng gồm thông tin người dùng, điểm và ngày thi.
 *     tags:
 *       - Exam
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: quizId
 *         in: path
 *         required: true
 *         description: ID đề thi
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lấy bảng xếp hạng thành công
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
 *                   example: Lấy bảng xếp hạng bài thi thành công
 *                 code:
 *                   type: string
 *                   example: '10000'
 *                 data:
 *                   type: object
 *                   properties:
 *                     quiz:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           format: uuid
 *                         title:
 *                           type: string
 *                     leaderboard:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           rank:
 *                             type: integer
 *                           user:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                                 format: uuid
 *                               fullName:
 *                                 type: string
 *                                 nullable: true
 *                               username:
 *                                 type: string
 *                                 nullable: true
 *                               avatarUrl:
 *                                 type: string
 *                                 nullable: true
 *                           point:
 *                             type: number
 *                             format: float
 *                           examDate:
 *                             type: string
 *                             format: date-time
 *                     myRank:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         rank:
 *                           type: integer
 *                         user:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                               format: uuid
 *                             fullName:
 *                               type: string
 *                               nullable: true
 *                             username:
 *                               type: string
 *                               nullable: true
 *                             avatarUrl:
 *                               type: string
 *                               nullable: true
 *                         point:
 *                           type: number
 *                           format: float
 *                         examDate:
 *                           type: string
 *                           format: date-time
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
    '/:quizId/leaderboard',
    authenticateToken(),
    validateDto(GetExamLeaderboardParamsDto, 'params'),
    asyncHandler(examController.getLeaderboard)
);

/**
 * @swagger
 * /api/v1/exams/attempt/{attemptId}/result:
 *   get:
 *     summary: Lấy chi tiết kết quả bài thi
 *     description: |
 *       Trả về chi tiết đáp án và kết quả từng câu hỏi sau khi bài thi đã được nộp.
 *       Mỗi câu hỏi trả về mảng các lựa chọn có `isCorrect` để phân biệt đúng/sai.
 *       Phù hợp cho nhiều loại câu hỏi (1 lựa chọn, nhiều lựa chọn).
 *     tags:
 *       - Exam
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: attemptId
 *         in: path
 *         required: true
 *         description: ID lượt làm bài
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lấy chi tiết kết quả bài thi thành công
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
 *                   example: Lấy chi tiết kết quả bài thi thành công
 *                 code:
 *                   type: string
 *                   example: '10000'
 *                 data:
 *                   type: object
 *                   properties:
 *                     attemptId:
 *                       type: string
 *                       format: uuid
 *                     quizId:
 *                       type: string
 *                       format: uuid
 *                     quizTitle:
 *                       type: string
 *                     score:
 *                       type: number
 *                       format: float
 *                     maxScore:
 *                       type: integer
 *                     isPassed:
 *                       type: boolean
 *                       nullable: true
 *                     passingScorePercentage:
 *                       type: integer
 *                       nullable: true
 *                     startedAt:
 *                       type: string
 *                       format: date-time
 *                     completedAt:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     timeSpentSeconds:
 *                       type: integer
 *                       nullable: true
 *                     questions:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           questionId:
 *                             type: string
 *                             format: uuid
 *                           questionTitle:
 *                             type: string
 *                           questionText:
 *                             type: string
 *                           questionType:
 *                             type: string
 *                             example: single_choice
 *                           questionImageUrl:
 *                             type: string
 *                             nullable: true
 *                           questionOrder:
 *                             type: integer
 *                           points:
 *                             type: integer
 *                           correctAnswer:
 *                             type: array
 *                             items:
 *                               type: string
 *                             example: [A]
 *                           selectedOptions:
 *                             type: array
 *                             items:
 *                               type: string
 *                             example: [A, C]
 *                           isCorrect:
 *                             type: boolean
 *                           explanation:
 *                             type: string
 *                             nullable: true
 *                           answerOptions:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 id:
 *                                   type: string
 *                                   format: uuid
 *                                 optionLabel:
 *                                   type: string
 *                                   example: A
 *                                 optionText:
 *                                   type: string
 *                                 optionImageUrl:
 *                                   type: string
 *                                   nullable: true
 *                                 optionOrder:
 *                                   type: integer
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
    '/attempt/:attemptId/result',
    authenticateToken(),
    validateDto(GetAttemptResultParamsDto, 'params'),
    asyncHandler(examController.getAttemptResult)
);

export default router;

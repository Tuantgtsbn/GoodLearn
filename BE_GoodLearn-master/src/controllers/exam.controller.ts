import { Request, Response } from 'express';
import { SuccessResponse } from '@src/core/ApiResponse';
import examService from '@src/services/exam.service';
import { TokenPayload } from '@src/middleware/auth.middleware';
import {
    GetExamAttemptParamsDataDto,
    GetExamLeaderboardParamsDataDto,
    ListExamsQueryDataDto,
    SaveExamAnswerDataDto,
    StartExamDataDto,
    SubmitExamDataDto,
} from '@src/dtos/exam.dto';
import { GetAttemptResultParamsDataDto } from '@src/dtos/exam-result.dto';

const listExams = async (req: Request, res: Response) => {
    const query = req.query as ListExamsQueryDataDto;

    const result = await examService.listExams(query);

    return new SuccessResponse(
        result.data,
        'Lấy danh sách đề thi thành công',
        result.metadata
    ).send(res);
};

const startExam = async (req: Request, res: Response) => {
    const user = req.user as TokenPayload;
    const body = req.body as StartExamDataDto;

    const result = await examService.startExam(user.id, body);

    const message = result.resumed
        ? 'Tiếp tục lượt làm bài đang diễn ra'
        : 'Bắt đầu làm bài thành công';

    return new SuccessResponse(result, message).send(res);
};

const saveAnswer = async (req: Request, res: Response) => {
    const user = req.user as TokenPayload;
    const body = req.body as SaveExamAnswerDataDto;

    const result = await examService.saveAnswer(user.id, body);

    const message = result.cleared
        ? 'Đã xóa đáp án của câu hỏi'
        : 'Lưu đáp án thành công';

    return new SuccessResponse(result, message).send(res);
};

const submitExam = async (req: Request, res: Response) => {
    const user = req.user as TokenPayload;
    const body = req.body as SubmitExamDataDto;

    const result = await examService.submitExam(user.id, body);

    const message = result.alreadySubmitted
        ? 'Lượt làm bài đã được nộp trước đó'
        : 'Nộp bài thành công';

    return new SuccessResponse(result, message).send(res);
};

const getAttemptDetail = async (req: Request, res: Response) => {
    const user = req.user as TokenPayload;
    const { attemptId } = req.params as GetExamAttemptParamsDataDto;

    const result = await examService.getAttemptDetail(user.id, attemptId);

    return new SuccessResponse(
        result,
        'Lấy chi tiết lượt làm bài thành công'
    ).send(res);
};

const getLeaderboard = async (req: Request, res: Response) => {
    const user = req.user as TokenPayload;
    const { quizId } = req.params as GetExamLeaderboardParamsDataDto;

    const result = await examService.getLeaderboard(user.id, quizId);

    return new SuccessResponse(
        result,
        'Lấy bảng xếp hạng bài thi thành công'
    ).send(res);
};

const getAttemptResult = async (req: Request, res: Response) => {
    const user = req.user as TokenPayload;
    const { attemptId } = req.params as GetAttemptResultParamsDataDto;

    const result = await examService.getAttemptResult(user.id, attemptId);

    return new SuccessResponse(
        result,
        'Lấy chi tiết kết quả bài thi thành công'
    ).send(res);
};

export default {
    listExams,
    startExam,
    saveAnswer,
    submitExam,
    getAttemptDetail,
    getLeaderboard,
    getAttemptResult,
};

import prisma from '@src/config/prisma';
import { CustomError, ErrorType } from '@src/core/Error';
import {
    ListExamsQueryDataDto,
    SaveExamAnswerDataDto,
    StartExamDataDto,
    SubmitExamDataDto,
} from '@src/dtos/exam.dto';
import {
    countCompletedAttemptsByUserQuiz,
    createQuizAttempt,
    deleteAttemptAnswer,
    ExamLeaderboardRow,
    findExamLeaderboardCurrentUserRank,
    findExamLeaderboardTop20,
    findAttemptDetailById,
    findAttemptForAnswer,
    findAttemptForSubmit,
    findOpenAttemptByUserQuiz,
    findQuestionInQuiz,
    findQuizForLeaderboard,
    findQuizById,
    incrementQuizTotalAttempts,
    listExamsWithPagination,
    upsertAttemptAnswer,
    findAttemptResultDetail,
} from '@src/daos/exam.dao';

type QuestionOptionPayload = {
    id: string;
    optionLabel: string;
    optionText: string;
    optionImageUrl: string | null;
    optionOrder: number;
};

type QuestionPayload = {
    id: string;
    questionTitle: string;
    questionText: string;
    questionType: string;
    questionImageUrl: string | null;
    points: number;
    questionOrder: number;
    answerOptions: QuestionOptionPayload[];
};

const normalizeOptions = (options: string[]) => {
    const normalized = options
        .map((option) => option.trim().toUpperCase())
        .filter((option) => option.length > 0);
    return Array.from(new Set(normalized)).sort();
};

const normalizeIncomingAnswers = (payload: SaveExamAnswerDataDto): string[] => {
    if (Array.isArray(payload.selectedOptions)) {
        return normalizeOptions(payload.selectedOptions);
    }

    if (Array.isArray(payload.answer)) {
        return normalizeOptions(payload.answer);
    }

    if (typeof payload.answer === 'string') {
        return normalizeOptions([payload.answer]);
    }

    return [];
};

const getElapsedSeconds = (startedAt: Date, now: Date = new Date()) => {
    return Math.max(
        0,
        Math.floor((now.getTime() - startedAt.getTime()) / 1000)
    );
};

const getTimeLeftSeconds = (
    startedAt: Date,
    durationSeconds: number | null,
    now: Date = new Date()
): number | null => {
    if (!durationSeconds || durationSeconds <= 0) {
        return null;
    }

    return Math.max(0, durationSeconds - getElapsedSeconds(startedAt, now));
};

const isExpired = (
    startedAt: Date,
    durationSeconds: number | null,
    now: Date = new Date()
) => {
    const timeLeftSeconds = getTimeLeftSeconds(startedAt, durationSeconds, now);
    return timeLeftSeconds !== null && timeLeftSeconds <= 0;
};

const areAnswersEqual = (selected: string[], correct: string[]) => {
    const normalizedSelected = normalizeOptions(selected);
    const normalizedCorrect = normalizeOptions(correct);

    if (normalizedSelected.length !== normalizedCorrect.length) {
        return false;
    }

    return normalizedSelected.every(
        (value, index) => value === normalizedCorrect[index]
    );
};

const mapQuestionsForClient = (
    questions: Array<{
        id: string;
        questionTitle: string;
        questionText: string;
        questionType: string;
        questionImageUrl: string | null;
        points: number;
        questrionOrder: number;
        answerOptions: Array<{
            id: string;
            optionLabel: string;
            optionText: string;
            optionImageUrl: string | null;
            optionOrder: number;
        }>;
    }>
): QuestionPayload[] => {
    return questions.map((question) => ({
        id: question.id,
        questionTitle: question.questionTitle,
        questionText: question.questionText,
        questionType: question.questionType,
        questionImageUrl: question.questionImageUrl,
        points: question.points,
        questionOrder: question.questrionOrder,
        answerOptions: question.answerOptions.map((option) => ({
            id: option.id,
            optionLabel: option.optionLabel,
            optionText: option.optionText,
            optionImageUrl: option.optionImageUrl,
            optionOrder: option.optionOrder,
        })),
    }));
};

const toAnswerMap = (
    answers: Array<{
        questionId: string;
        selectedOptions: string[];
    }>
) => {
    return answers.reduce<Record<string, string[]>>((acc, answer) => {
        acc[answer.questionId] = answer.selectedOptions;
        return acc;
    }, {});
};

const mapLeaderboardEntry = (row: ExamLeaderboardRow) => {
    return {
        rank: row.rank,
        user: {
            id: row.userId,
            fullName: row.fullName,
            username: row.username,
            avatarUrl: row.avatarUrl,
        },
        point: Number(row.point),
        examDate: row.examDate,
    };
};

const listExams = async (query: ListExamsQueryDataDto) => {
    const where: Record<string, unknown> = {};

    if (query.subjectId) {
        where.subjectId = query.subjectId;
    }

    if (query.testCategoryId) {
        where.testCategoryId = query.testCategoryId;
    }

    if (typeof query.gradeLevel === 'number') {
        where.gradeLevel = query.gradeLevel;
    }

    if (typeof query.isFeatured === 'boolean') {
        where.isFeatured = query.isFeatured;
    }

    if (typeof query.isOfSystem === 'boolean') {
        where.isOfSystem = query.isOfSystem;
    }

    if (typeof query.isPublic === 'boolean') {
        where.isPublic = query.isPublic;
    } else {
        where.isPublic = true;
    }

    const pagination: {
        page: string;
        limit: string;
        sortBy: string;
        sortOrder: 'asc' | 'desc';
        search?: string;
    } = {
        page: query.page,
        limit: query.limit,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
    };

    if (query.search) {
        pagination.search = query.search;
    }

    const result = await listExamsWithPagination(where, pagination);

    return {
        data: result.data.map((exam) => ({
            id: exam.id,
            title: exam.title,
            description: exam.description,
            gradeLevel: exam.gradeLevel,
            timeLimit: exam.timeLimit,
            passingScorePercentage: exam.passingScorePercentage,
            pointsToComplete: exam.pointsToComplete,
            pointsToEarn: exam.pointsToEarn,
            isPublic: exam.isPublic,
            isFeatured: exam.isFeatured,
            isOfSystem: exam.isOfSystem,
            totalAttempts: exam.totalAttempts,
            totalCompletions: exam.totalCompletions,
            averageScore: Number(exam.averageScore),
            questionCount: exam._count.questions,
            attemptCount: exam._count.attempts,
            subject: exam.subject,
            testCategory: exam.testCategory,
            createdAt: exam.createdAt,
            updatedAt: exam.updatedAt,
        })),
        metadata: result.metadata,
    };
};

const startExam = async (userId: string, payload: StartExamDataDto) => {
    const quiz = await findQuizById(payload.quizId);

    if (!quiz) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Không tìm thấy đề thi');
    }

    if (quiz.questions.length === 0) {
        throw new CustomError(
            ErrorType.BAD_REQUEST,
            'Đề thi chưa có câu hỏi để bắt đầu'
        );
    }

    const openAttempt = await findOpenAttemptByUserQuiz(userId, payload.quizId);
    if (openAttempt) {
        return {
            attemptId: openAttempt.id,
            quizId: openAttempt.quizId,
            durationSeconds: openAttempt.quiz.timeLimit,
            startedAt: openAttempt.startedAt,
            timeLeftSeconds: getTimeLeftSeconds(
                openAttempt.startedAt,
                openAttempt.quiz.timeLimit
            ),
            resumed: true,
            answers: toAnswerMap(openAttempt.answers),
            questions: mapQuestionsForClient(openAttempt.quiz.questions),
        };
    }

    if (quiz.maxAttemptsPerUser > 0) {
        const completedAttempts = await countCompletedAttemptsByUserQuiz(
            userId,
            payload.quizId
        );

        if (completedAttempts >= quiz.maxAttemptsPerUser) {
            throw new CustomError(
                ErrorType.FORBIDDEN,
                'Bạn đã dùng hết số lần làm đề này'
            );
        }
    }

    const maxScore = quiz.questions.reduce(
        (sum, question) => sum + question.points,
        0
    );

    const attempt = await createQuizAttempt(userId, payload.quizId, maxScore);
    await incrementQuizTotalAttempts(payload.quizId);

    return {
        attemptId: attempt.id,
        quizId: payload.quizId,
        durationSeconds: quiz.timeLimit,
        startedAt: attempt.startedAt,
        timeLeftSeconds: getTimeLeftSeconds(attempt.startedAt, quiz.timeLimit),
        resumed: false,
        answers: {},
        questions: mapQuestionsForClient(quiz.questions),
    };
};

const saveAnswer = async (userId: string, payload: SaveExamAnswerDataDto) => {
    const attempt = await findAttemptForAnswer(payload.attemptId, userId);

    if (!attempt) {
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'Không tìm thấy lượt làm bài'
        );
    }

    if (attempt.completedAt) {
        throw new CustomError(
            ErrorType.BAD_REQUEST,
            'Bài thi đã nộp, không thể cập nhật đáp án'
        );
    }

    if (isExpired(attempt.startedAt, attempt.quiz.timeLimit)) {
        throw new CustomError(
            ErrorType.BAD_REQUEST,
            'Đã hết thời gian làm bài, vui lòng nộp bài'
        );
    }

    const question = await findQuestionInQuiz(
        attempt.quizId,
        payload.questionId
    );

    if (!question) {
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'Câu hỏi không thuộc đề thi của lượt làm này'
        );
    }

    const selectedOptions = normalizeIncomingAnswers(payload);

    if (selectedOptions.length === 0) {
        await deleteAttemptAnswer(payload.attemptId, payload.questionId);
        return {
            attemptId: payload.attemptId,
            questionId: payload.questionId,
            selectedOptions: [],
            cleared: true,
        };
    }

    const saved = await upsertAttemptAnswer(
        payload.attemptId,
        payload.questionId,
        selectedOptions
    );

    return {
        attemptId: saved.attemptId,
        questionId: saved.questionId,
        selectedOptions: saved.selectedOptions,
        answeredAt: saved.answeredAt,
        cleared: false,
    };
};

const submitExam = async (userId: string, payload: SubmitExamDataDto) => {
    const foundAttempt = await findAttemptForSubmit(payload.attemptId, userId);

    if (!foundAttempt) {
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'Không tìm thấy lượt làm bài'
        );
    }

    if (foundAttempt.completedAt) {
        const rawPoints = foundAttempt.answers.reduce(
            (sum, answer) => sum + (answer.pointsEarned || 0),
            0
        );
        return {
            attemptId: foundAttempt.id,
            alreadySubmitted: true,
            score: Number(foundAttempt.score),
            maxScore: foundAttempt.maxScore,
            rawPoints,
            isPassed: foundAttempt.isPassed,
            pointsEarned: foundAttempt.pointsEarned,
            completedAt: foundAttempt.completedAt,
            timeSpentSeconds: foundAttempt.timeSpentSeconds,
        };
    }

    const now = new Date();

    const result = await prisma.$transaction(async (tx) => {
        const attempt = await tx.quizAttempt.findFirst({
            where: {
                id: payload.attemptId,
                userId,
            },
            include: {
                answers: true,
                quiz: {
                    select: {
                        id: true,
                        timeLimit: true,
                        passingScorePercentage: true,
                        pointsToEarn: true,
                        totalCompletions: true,
                        averageScore: true,
                        questions: {
                            select: {
                                id: true,
                                points: true,
                                correctAnswer: true,
                            },
                        },
                    },
                },
            },
        });

        if (!attempt) {
            throw new CustomError(
                ErrorType.NOT_FOUND,
                'Không tìm thấy lượt làm bài'
            );
        }

        if (attempt.completedAt) {
            return { alreadySubmitted: true, attempt } as const;
        }

        const answerByQuestionId = new Map(
            attempt.answers.map((answer) => [answer.questionId, answer])
        );

        const gradedByAnswerId = new Map<
            string,
            { isCorrect: boolean; pointsEarned: number }
        >();

        let maxScore = 0;
        let rawPoints = 0;

        attempt.quiz.questions.forEach((question) => {
            maxScore += question.points;
            const answer = answerByQuestionId.get(question.id);
            if (!answer) {
                return;
            }

            const correct = areAnswersEqual(
                answer.selectedOptions,
                question.correctAnswer
            );
            const pointsEarned = correct ? question.points : 0;
            gradedByAnswerId.set(answer.id, {
                isCorrect: correct,
                pointsEarned,
            });
            rawPoints += pointsEarned;
        });

        await Promise.all(
            attempt.answers.map((answer) => {
                const graded = gradedByAnswerId.get(answer.id);
                return tx.quizAttemptAnswer.update({
                    where: { id: answer.id },
                    data: {
                        isCorrect: graded?.isCorrect || false,
                        pointsEarned: graded?.pointsEarned || 0,
                    },
                });
            })
        );

        const score =
            maxScore > 0
                ? Number(((rawPoints / maxScore) * 100).toFixed(2))
                : 0;

        const passingScore = attempt.quiz.passingScorePercentage;
        const isPassed =
            typeof passingScore === 'number' ? score >= passingScore : null;

        const timeSpentSeconds = getElapsedSeconds(attempt.startedAt, now);
        const rewardPoints = isPassed === true ? attempt.quiz.pointsToEarn : 0;

        const updatedAttempt = await tx.quizAttempt.update({
            where: { id: attempt.id },
            data: {
                score,
                maxScore,
                isPassed,
                completedAt: now,
                timeSpentSeconds,
                pointsEarned: rewardPoints,
            },
        });

        const oldTotalCompletions = attempt.quiz.totalCompletions;
        const newTotalCompletions = oldTotalCompletions + 1;
        const oldAverageScore = Number(attempt.quiz.averageScore);
        const newAverageScore = Number(
            (
                (oldAverageScore * oldTotalCompletions + score) /
                newTotalCompletions
            ).toFixed(2)
        );

        await tx.quizz.update({
            where: { id: attempt.quiz.id },
            data: {
                totalCompletions: newTotalCompletions,
                averageScore: newAverageScore,
            },
        });

        return {
            alreadySubmitted: false,
            attempt: updatedAttempt,
            score,
            maxScore,
            rawPoints,
            isPassed,
            pointsEarned: rewardPoints,
            timeSpentSeconds,
            autoSubmitted: isExpired(
                attempt.startedAt,
                attempt.quiz.timeLimit,
                now
            ),
        } as const;
    });

    if (result.alreadySubmitted) {
        const rawPoints = result.attempt.answers.reduce(
            (sum, answer) => sum + (answer.pointsEarned || 0),
            0
        );
        return {
            attemptId: result.attempt.id,
            alreadySubmitted: true,
            score: Number(result.attempt.score),
            maxScore: result.attempt.maxScore,
            rawPoints,
            isPassed: result.attempt.isPassed,
            pointsEarned: result.attempt.pointsEarned,
            completedAt: result.attempt.completedAt,
            timeSpentSeconds: result.attempt.timeSpentSeconds,
        };
    }

    return {
        attemptId: result.attempt.id,
        alreadySubmitted: false,
        score: result.score,
        maxScore: result.maxScore,
        rawPoints: result.rawPoints,
        isPassed: result.isPassed,
        pointsEarned: result.pointsEarned,
        completedAt: result.attempt.completedAt,
        timeSpentSeconds: result.timeSpentSeconds,
        autoSubmitted: result.autoSubmitted,
    };
};

const getAttemptDetail = async (userId: string, attemptId: string) => {
    const attempt = await findAttemptDetailById(attemptId, userId);

    if (!attempt) {
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'Không tìm thấy lượt làm bài'
        );
    }

    return {
        attemptId: attempt.id,
        quizId: attempt.quizId,
        startedAt: attempt.startedAt,
        completedAt: attempt.completedAt,
        durationSeconds: attempt.quiz.timeLimit,
        timeLeftSeconds: getTimeLeftSeconds(
            attempt.startedAt,
            attempt.quiz.timeLimit
        ),
        isCompleted: Boolean(attempt.completedAt),
        isExpired: isExpired(attempt.startedAt, attempt.quiz.timeLimit),
        answers: toAnswerMap(attempt.answers),
        questions: mapQuestionsForClient(attempt.quiz.questions),
    };
};

const getLeaderboard = async (userId: string, quizId: string) => {
    const quiz = await findQuizForLeaderboard(quizId);

    if (!quiz) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Không tìm thấy đề thi');
    }

    const [leaderboardRows, currentUserRankRow] = await Promise.all([
        findExamLeaderboardTop20(quizId),
        findExamLeaderboardCurrentUserRank(quizId, userId),
    ]);

    return {
        quiz: {
            id: quiz.id,
            title: quiz.title,
        },
        leaderboard: leaderboardRows.map(mapLeaderboardEntry),
        myRank: currentUserRankRow
            ? mapLeaderboardEntry(currentUserRankRow)
            : null,
    };
};

type QuestionResult = {
    questionId: string;
    questionTitle: string;
    questionText: string;
    questionType: string;
    questionImageUrl: string | null;
    questionOrder: number;
    points: number;
    correctAnswer: string[];
    selectedOptions: string[];
    isCorrect: boolean;
    explanation: string | null;
    answerOptions: {
        id: string;
        optionLabel: string;
        optionText: string;
        optionImageUrl: string | null;
        optionOrder: number;
    }[];
};

const getAttemptResult = async (userId: string, attemptId: string) => {
    const attempt = await findAttemptResultDetail(attemptId, userId);

    if (!attempt) {
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'Không tìm thấy lượt làm bài hoặc bài thi chưa được nộp'
        );
    }

    const questionResults: QuestionResult[] = attempt.answers.map((answer) => {
        const question = answer.question;
        const correctAnswer = question.correctAnswer || [];
        const selectedOptions = answer.selectedOptions || [];

        const isCorrect = areAnswersEqual(selectedOptions, correctAnswer);

        return {
            questionId: question.id,
            questionTitle: question.questionTitle,
            questionText: question.questionText,
            questionType: question.questionType,
            questionImageUrl: question.questionImageUrl,
            questionOrder: question.questrionOrder,
            points: question.points,
            correctAnswer,
            selectedOptions,
            isCorrect,
            explanation: question.explanation,
            answerOptions: question.answerOptions.map((option) => ({
                id: option.id,
                optionLabel: option.optionLabel,
                optionText: option.optionText,
                optionImageUrl: option.optionImageUrl,
                optionOrder: option.optionOrder,
            })),
        };
    });

    return {
        attemptId: attempt.id,
        quizId: attempt.quizId,
        quizTitle: attempt.quiz.title,
        score: Number(attempt.score),
        maxScore: attempt.maxScore,
        isPassed: attempt.isPassed,
        passingScorePercentage: attempt.quiz.passingScorePercentage,
        startedAt: attempt.startedAt,
        completedAt: attempt.completedAt,
        timeSpentSeconds: attempt.timeSpentSeconds,
        questions: questionResults,
    };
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

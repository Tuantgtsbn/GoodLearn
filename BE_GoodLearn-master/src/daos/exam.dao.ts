import prisma from '@src/config/prisma';
import { createQueryBuilder } from '@src/helpers/queryBuilder';
import { Prisma } from '@prisma/client';

const examQuery = createQueryBuilder('quizz');

export const listExamsWithPagination = async (
    where: Record<string, unknown>,
    pagination: {
        page?: string;
        limit?: string;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
        search?: string;
    }
) => {
    return examQuery.findManyWithPagination(
        {
            where: where as any,
            include: {
                subject: {
                    select: {
                        subjectId: true,
                        subjectName: true,
                        subjectCode: true,
                    },
                },
                testCategory: {
                    select: {
                        categoryId: true,
                        categoryName: true,
                        categoryCode: true,
                    },
                },
                _count: {
                    select: {
                        questions: true,
                        attempts: true,
                    },
                },
            },
        },
        pagination
    );
};

export const findQuizById = async (quizId: string) => {
    return prisma.quizz.findUnique({
        where: { id: quizId },
        include: {
            questions: {
                orderBy: { questrionOrder: 'asc' },
                include: {
                    answerOptions: {
                        orderBy: { optionOrder: 'asc' },
                    },
                },
            },
        },
    });
};

export const countCompletedAttemptsByUserQuiz = async (
    userId: string,
    quizId: string
) => {
    return prisma.quizAttempt.count({
        where: {
            userId,
            quizId,
            completedAt: { not: null },
        },
    });
};

export const findOpenAttemptByUserQuiz = async (
    userId: string,
    quizId: string
) => {
    return prisma.quizAttempt.findFirst({
        where: {
            userId,
            quizId,
            completedAt: null,
        },
        include: {
            answers: true,
            quiz: {
                include: {
                    questions: {
                        orderBy: { questrionOrder: 'asc' },
                        include: {
                            answerOptions: {
                                orderBy: { optionOrder: 'asc' },
                            },
                        },
                    },
                },
            },
        },
    });
};

export const createQuizAttempt = async (
    userId: string,
    quizId: string,
    maxScore: number
) => {
    return prisma.quizAttempt.create({
        data: {
            userId,
            quizId,
            maxScore,
        },
    });
};

export const incrementQuizTotalAttempts = async (quizId: string) => {
    return prisma.quizz.update({
        where: { id: quizId },
        data: {
            totalAttempts: {
                increment: 1,
            },
        },
    });
};

export const findAttemptForAnswer = async (
    attemptId: string,
    userId: string
) => {
    return prisma.quizAttempt.findFirst({
        where: {
            id: attemptId,
            userId,
        },
        include: {
            quiz: {
                select: {
                    id: true,
                    timeLimit: true,
                },
            },
        },
    });
};

export const findQuestionInQuiz = async (
    quizId: string,
    questionId: string
) => {
    return prisma.quizQuestion.findFirst({
        where: {
            id: questionId,
            quizId,
        },
        select: {
            id: true,
            questionType: true,
        },
    });
};

export const upsertAttemptAnswer = async (
    attemptId: string,
    questionId: string,
    selectedOptions: string[]
) => {
    return prisma.quizAttemptAnswer.upsert({
        where: {
            attemptId_questionId: {
                attemptId,
                questionId,
            },
        },
        create: {
            attemptId,
            questionId,
            selectedOptions,
        },
        update: {
            selectedOptions,
            answeredAt: new Date(),
        },
    });
};

export const deleteAttemptAnswer = async (
    attemptId: string,
    questionId: string
) => {
    return prisma.quizAttemptAnswer.deleteMany({
        where: {
            attemptId,
            questionId,
        },
    });
};

export const findAttemptDetailById = async (
    attemptId: string,
    userId: string
) => {
    return prisma.quizAttempt.findFirst({
        where: {
            id: attemptId,
            userId,
        },
        include: {
            answers: true,
            quiz: {
                include: {
                    questions: {
                        orderBy: { questrionOrder: 'asc' },
                        include: {
                            answerOptions: {
                                orderBy: { optionOrder: 'asc' },
                            },
                        },
                    },
                },
            },
        },
    });
};

export const findAttemptForSubmit = async (
    attemptId: string,
    userId: string
) => {
    return prisma.quizAttempt.findFirst({
        where: {
            id: attemptId,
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
                            questionType: true,
                            points: true,
                            correctAnswer: true,
                        },
                    },
                },
            },
        },
    });
};

export const findQuizForLeaderboard = async (quizId: string) => {
    return prisma.quizz.findUnique({
        where: { id: quizId },
        select: {
            id: true,
            title: true,
        },
    });
};

export type ExamLeaderboardRow = {
    rank: number;
    userId: string;
    point: Prisma.Decimal;
    examDate: Date;
    fullName: string | null;
    username: string | null;
    avatarUrl: string | null;
};

export const findExamLeaderboardTop20 = async (quizId: string) => {
    return prisma.$queryRaw<ExamLeaderboardRow[]>(Prisma.sql`
        WITH best_attempt_per_user AS (
            SELECT DISTINCT ON (qa.user_id)
                qa.user_id AS "userId",
                qa.score AS "point",
                qa.completed_at AS "examDate"
            FROM quiz_attempts qa
            WHERE qa.quiz_id = ${quizId}
              AND qa.completed_at IS NOT NULL
            ORDER BY qa.user_id, qa.score DESC, qa.completed_at ASC, qa.created_at ASC
        ),
        ranked AS (
            SELECT
                b."userId",
                b."point",
                b."examDate",
                DENSE_RANK() OVER (ORDER BY b."point" DESC, b."examDate" ASC) AS rank
            FROM best_attempt_per_user b
        )
        SELECT
            r.rank::int AS rank,
            r."userId",
            r."point",
            r."examDate",
            u.full_name AS "fullName",
            u.username AS "username",
            u.avatar_url AS "avatarUrl"
        FROM ranked r
        INNER JOIN users u ON u.id = r."userId"
        ORDER BY r.rank ASC, r."examDate" ASC
        LIMIT 20
    `);
};

export const findExamLeaderboardCurrentUserRank = async (
    quizId: string,
    userId: string
) => {
    const rows = await prisma.$queryRaw<ExamLeaderboardRow[]>(Prisma.sql`
        WITH best_attempt_per_user AS (
            SELECT DISTINCT ON (qa.user_id)
                qa.user_id AS "userId",
                qa.score AS "point",
                qa.completed_at AS "examDate"
            FROM quiz_attempts qa
            WHERE qa.quiz_id = ${quizId}
              AND qa.completed_at IS NOT NULL
            ORDER BY qa.user_id, qa.score DESC, qa.completed_at ASC, qa.created_at ASC
        ),
        ranked AS (
            SELECT
                b."userId",
                b."point",
                b."examDate",
                DENSE_RANK() OVER (ORDER BY b."point" DESC, b."examDate" ASC) AS rank
            FROM best_attempt_per_user b
        )
        SELECT
            r.rank::int AS rank,
            r."userId",
            r."point",
            r."examDate",
            u.full_name AS "fullName",
            u.username AS "username",
            u.avatar_url AS "avatarUrl"
        FROM ranked r
        INNER JOIN users u ON u.id = r."userId"
        WHERE r."userId" = ${userId}
        LIMIT 1
    `);

    return rows[0] || null;
};

export const findAttemptResultDetail = async (
    attemptId: string,
    userId: string
) => {
    return prisma.quizAttempt.findFirst({
        where: {
            id: attemptId,
            userId,
            completedAt: { not: null },
        },
        include: {
            answers: {
                orderBy: {
                    question: {
                        questrionOrder: 'asc',
                    },
                },
                include: {
                    question: {
                        include: {
                            answerOptions: {
                                orderBy: { optionOrder: 'asc' },
                            },
                        },
                    },
                },
            },
            quiz: {
                select: {
                    id: true,
                    title: true,
                    passingScorePercentage: true,
                },
            },
        },
    });
};

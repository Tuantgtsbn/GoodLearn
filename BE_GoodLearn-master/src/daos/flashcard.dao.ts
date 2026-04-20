import prisma from '@src/config/prisma';
import { createQueryBuilder } from '@src/helpers/queryBuilder';
import { CreateFlashcardSetDataDto } from '@src/dtos/flashcard.dto';
import { FlashcardStatus } from '@prisma/client';

const flashcardSetQuery = createQueryBuilder('flashcardSet');

// ─── Create ──────────────────────────────────────────────────────────────────

export const createFlashcardSet = async (
    data: CreateFlashcardSetDataDto,
    userId: string
) => {
    return prisma.flashcardSet.create({
        data: {
            title: data.title,
            userId: userId,
            description: data.description ?? null,
            subjectId: data.subjectId ?? null,
            gradeLevel: data.gradeLevel ?? null,
            isPublic: data.isPublic,
            generationStatus: FlashcardStatus.COMPLETED,
            flashcards: {
                create: data.cards.map((card, index) => ({
                    type: card.type,
                    frontContent: card.frontContent,
                    backContent: card.backContent,
                    frontImageUrl: card.frontImageUrl ?? null,
                    backImageUrl: card.backImageUrl ?? null,
                    audioUrl: card.audioUrl ?? null,
                    cardOrder: card.cardOrder ?? index,
                })),
            },
        },
        include: {
            flashcards: {
                orderBy: { cardOrder: 'asc' },
            },
        },
    });
};

// ─── List with pagination ─────────────────────────────────────────────────────

export const listFlashcardSetsWithPagination = async (
    where: Record<string, unknown>,
    pagination: {
        page: string;
        limit: string;
        sortBy: string;
        sortOrder: 'asc' | 'desc';
        search?: string;
    }
) => {
    return flashcardSetQuery.findManyWithPagination(
        {
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        fullName: true,
                        avatarUrl: true,
                    },
                },
                subject: {
                    select: {
                        subjectId: true,
                        subjectName: true,
                        subjectCode: true,
                        colorHex: true,
                        iconName: true,
                    },
                },
                _count: {
                    select: { flashcards: true },
                },
            },
            orderBy: { [pagination.sortBy]: pagination.sortOrder },
        },
        pagination
    );
};

// ─── Find by ID ───────────────────────────────────────────────────────────────

export const findFlashcardSetById = async (id: string) => {
    return prisma.flashcardSet.findUnique({
        where: { id },
        include: {
            user: {
                select: {
                    id: true,
                    username: true,
                    fullName: true,
                    avatarUrl: true,
                },
            },
            subject: {
                select: {
                    subjectId: true,
                    subjectName: true,
                    subjectCode: true,
                    colorHex: true,
                    iconName: true,
                },
            },
            flashcards: {
                orderBy: { cardOrder: 'asc' },
            },
        },
    });
};

// ─── Exists check ─────────────────────────────────────────────────────────────

export const checkFlashcardSetExists = async (id: string) => {
    return flashcardSetQuery.exists({ id });
};

export const updateFlashcardSetVisibility = async (
    id: string,
    isPublic: boolean
) => {
    return prisma.flashcardSet.update({
        where: { id },
        data: {
            isPublic,
        },
    });
};

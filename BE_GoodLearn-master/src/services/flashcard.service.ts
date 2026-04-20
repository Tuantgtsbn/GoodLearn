import {
    CreateFlashcardSetDataDto,
    ListFlashcardSetQueryDataDto,
} from '@src/dtos/flashcard.dto';
import {
    createFlashcardSet,
    listFlashcardSetsWithPagination,
    findFlashcardSetById,
    updateFlashcardSetVisibility,
} from '@src/daos/flashcard.dao';
import { QUOTA_COSTS, isQuotaEnabled } from '@src/config/quota';
import { CustomError, ErrorType } from '@src/core/Error';
import quotaService from '@src/services/quota.service';

// ─── Create ──────────────────────────────────────────────────────────────────

const create = async (data: CreateFlashcardSetDataDto, userId: string) => {
    if (isQuotaEnabled()) {
        const hasFlashcardQuota = await quotaService.hasQuota(userId, {
            flashcardDelta: QUOTA_COSTS.FLASHCARD_GENERATION,
        });

        if (!hasFlashcardQuota) {
            throw new CustomError(
                ErrorType.ToManyRequest,
                'Bạn đã hết lượt tạo flashcard. Vui lòng nâng cấp gói để tiếp tục.'
            );
        }
    }

    const flashcardSet = await createFlashcardSet(data, userId);

    if (isQuotaEnabled()) {
        await quotaService.consumeQuota({
            userId,
            actionType: 'FLASHCARD_USAGE',
            flashcardDelta: QUOTA_COSTS.FLASHCARD_GENERATION,
            referenceType: 'flashcard_set',
            referenceId: flashcardSet.id,
            description: `Consume quota for flashcard set ${flashcardSet.id}`,
        });
    }

    return flashcardSet;
};

const resolveVisibilityWhere = (
    query: ListFlashcardSetQueryDataDto,
    requestUserId?: string
) => {
    if (query.scope === 'mine') {
        if (!requestUserId) {
            throw new CustomError(
                ErrorType.UNAUTHORIZED,
                'Bạn cần đăng nhập để xem nội dung của mình'
            );
        }

        return { userId: requestUserId };
    }

    if (query.scope === 'public') {
        return { isPublic: true };
    }

    if (query.isPublic !== undefined) {
        return { isPublic: query.isPublic };
    }

    if (requestUserId) {
        return {
            OR: [{ isPublic: true }, { userId: requestUserId }],
        };
    }

    return { isPublic: true };
};

// ─── List ─────────────────────────────────────────────────────────────────────

const list = async (
    query: ListFlashcardSetQueryDataDto,
    requestUserId?: string
) => {
    const where: Record<string, unknown> = resolveVisibilityWhere(
        query,
        requestUserId
    );

    if (query.subjectId !== undefined) {
        where.subjectId = query.subjectId;
    }

    if (query.gradeLevel !== undefined) {
        where.gradeLevel = query.gradeLevel;
    }

    const pagination = {
        page: query.page,
        limit: query.limit,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
        ...(query.search ? { search: query.search } : {}),
    };

    const result = await listFlashcardSetsWithPagination(where, pagination);

    return {
        data: result.data.map((item: any) => ({
            id: item.id,
            title: item.title,
            description: item.description,
            subjectId: item.subjectId,
            subject: item.subject,
            gradeLevel: item.gradeLevel,
            isPublic: item.isPublic,
            isFeatured: item.isFeatured,
            cardCount: item._count?.flashcards ?? 0,
            viewCount: item.viewCount,
            likeCount: item.likeCount,
            generationStatus: item.generationStatus,
            user: item.user,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
        })),
        metadata: result.metadata,
    };
};

// ─── Get by ID ────────────────────────────────────────────────────────────────

const getById = async (id: string, requestUserId?: string) => {
    const flashcardSet = await findFlashcardSetById(id);

    if (!flashcardSet) {
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'Không tìm thấy bộ thẻ flashcard'
        );
    }

    // Nếu không public, chỉ chủ sở hữu mới được xem
    if (!flashcardSet.isPublic && flashcardSet.userId !== requestUserId) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'Bạn không có quyền xem bộ thẻ này'
        );
    }

    return flashcardSet;
};

const setVisibility = async (
    id: string,
    requestUserId: string,
    isPublic: boolean
) => {
    const flashcardSet = await findFlashcardSetById(id);

    if (!flashcardSet) {
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'Không tìm thấy bộ thẻ flashcard'
        );
    }

    if (!flashcardSet.userId || flashcardSet.userId !== requestUserId) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'Bạn không có quyền cập nhật bộ thẻ này'
        );
    }

    const updated = await updateFlashcardSetVisibility(id, isPublic);

    return {
        id: updated.id,
        isPublic: updated.isPublic,
        updatedAt: updated.updatedAt,
    };
};

const share = async (id: string, requestUserId: string) => {
    return setVisibility(id, requestUserId, true);
};

const unshare = async (id: string, requestUserId: string) => {
    return setVisibility(id, requestUserId, false);
};

export default {
    create,
    list,
    getById,
    share,
    unshare,
};

import { ListVideoQueryDataDto, VideoParamsDataDto } from '@src/dtos/video.dto';
import { CustomError, ErrorType } from '@src/core/Error';
import {
    listVideosWithPagination,
    findVideoById,
    updateVideoVisibility,
} from '@src/daos/video.dao';
import { getPublicUrl } from '@src/helpers/upload';

const resolveVisibilityWhere = (
    query: ListVideoQueryDataDto,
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

const list = async (query: ListVideoQueryDataDto, requestUserId?: string) => {
    const where: Record<string, unknown> = resolveVisibilityWhere(
        query,
        requestUserId
    );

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

    const result = await listVideosWithPagination(where, pagination);

    return {
        data: result.data.map((item: any) => ({
            id: item.id,
            title: item.title,
            description: item.description,
            subject: item.subject,
            gradeLevel: item.gradeLevel,
            aiModel: item.aiModel,
            generationStatus: item.generationStatus,
            videoUrl: item.videoUrl ? getPublicUrl(item.videoUrl) : null,
            thumbnailUrl: item.thumbnailUrl
                ? getPublicUrl(item.thumbnailUrl)
                : null,
            duration: item.duration,
            fileSize: item.fileSize,
            isPublic: item.isPublic,
            isFeatured: item.isFeatured,
            viewCount: item.viewCount,
            likeCount: item.likeCount,
            user: item.user,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
        })),
        metadata: result.metadata,
    };
};

const getById = async (
    id: VideoParamsDataDto['id'],
    requestUserId?: string
) => {
    const video = await findVideoById(id);

    if (!video) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Không tìm thấy video');
    }

    if (!video.isPublic && video.userId !== requestUserId) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'Bạn không có quyền xem video này'
        );
    }

    return {
        ...video,
        videoUrl: video.videoUrl ? getPublicUrl(video.videoUrl) : null,
        thumbnailUrl: video.thumbnailUrl
            ? getPublicUrl(video.thumbnailUrl)
            : null,
    };
};

const setVisibility = async (
    id: VideoParamsDataDto['id'],
    requestUserId: string,
    isPublic: boolean
) => {
    const video = await findVideoById(id);

    if (!video) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Không tìm thấy video');
    }

    if (!video.userId || video.userId !== requestUserId) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'Bạn không có quyền cập nhật video này'
        );
    }

    const updated = await updateVideoVisibility(id, isPublic);

    return {
        id: updated.id,
        isPublic: updated.isPublic,
        updatedAt: updated.updatedAt,
    };
};

const share = async (id: VideoParamsDataDto['id'], requestUserId: string) => {
    return setVisibility(id, requestUserId, true);
};

const unshare = async (id: VideoParamsDataDto['id'], requestUserId: string) => {
    return setVisibility(id, requestUserId, false);
};

export default {
    list,
    getById,
    share,
    unshare,
};

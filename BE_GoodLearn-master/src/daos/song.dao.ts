import { CreateSongDataDto } from '@src/dtos/song.dto';
import { createQueryBuilder } from '@src/helpers/queryBuilder';

const songQuery = createQueryBuilder('song');
const songScoreQuery = createQueryBuilder('songScore');

export const createSong = async (data: CreateSongDataDto) => {
    return songQuery.create(
        {
            title: data.title,
            artists: data.artists,
            genre: data.genre ?? null,
            durationSeconds: data.durationSeconds ?? null,
            hasReferenceAudio: data.hasReferenceAudio ?? false,
        },
        {
            include: {
                songFiles: {
                    include: { file: true },
                },
            },
        }
    );
};

export const listSongsWithPagination = async (
    where: Record<string, unknown>,
    pagination: {
        page: string;
        limit: string;
        sortBy: string;
        sortOrder: 'asc' | 'desc';
        search?: string;
    }
) => {
    return songQuery.findManyWithPagination(
        {
            where,
            include: {
                songFiles: {
                    include: { file: true },
                },
            },
        },
        pagination
    );
};

export const findSongById = async (id: string) => {
    return songQuery.findById(id, {
        include: {
            songFiles: {
                include: { file: true },
            },
        },
    });
};

export const listSongScoresWithPagination = async (
    songId: string,
    pagination: {
        page: string;
        limit: string;
        sortBy: string;
        sortOrder: 'asc' | 'desc';
    }
) => {
    return songScoreQuery.findManyWithPagination(
        {
            where: { songId },
            include: {
                user: {
                    select: { id: true, fullName: true, avatarUrl: true },
                },
            },
        },
        pagination
    );
};

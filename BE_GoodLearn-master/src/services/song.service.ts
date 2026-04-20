import {
    CreateSongDataDto,
    ListSongQueryDataDto,
    ListSongScoreQueryDataDto,
} from '@src/dtos/song.dto';
import {
    createSong,
    findSongById,
    listSongsWithPagination,
    listSongScoresWithPagination,
} from '@src/daos/song.dao';
import { CustomError, ErrorType } from '@src/core/Error';
import { uploadSongFiles, SongFileUpload } from './songFile.service';
import axios from 'axios';
import FormData from 'form-data';
import prisma from '@src/config/prisma';
import quotaService from './quota.service';
import { getPublicUrl } from '@src/helpers/upload';

const formatSongResponse = (song: any) => {
    const songFiles = song.songFiles || [];

    const formattedFiles: Record<string, string | null> = {
        thumbnail: null,
        lrc: null,
        audio_original: null,
        audio_karaoke: null,
    };

    songFiles.forEach((sf: any) => {
        const pathOrUrl = sf.file?.storageUrl || sf.file?.cdnUrl || null;
        if (
            pathOrUrl &&
            sf.usageType &&
            formattedFiles[sf.usageType] !== undefined
        ) {
            formattedFiles[sf.usageType] = getPublicUrl(pathOrUrl);
        }
    });

    return {
        id: song.id,
        title: song.title,
        artists: song.artists,
        genre: song.genre,
        durationSeconds: song.durationSeconds,
        hasReferenceAudio: song.hasReferenceAudio,
        createdAt: song.createdAt,
        songFiles: formattedFiles,
    };
};

const create = async (
    data: CreateSongDataDto,
    files?: { [fieldname: string]: Express.Multer.File[] }
) => {
    const song = await createSong(data);

    if (files) {
        const fileUploads: SongFileUpload[] = [];

        if (files.thumbnail && files.thumbnail.length > 0) {
            fileUploads.push({
                file: files.thumbnail[0]!,
                usageType: 'thumbnail',
            });
        }
        if (files.lrc && files.lrc.length > 0) {
            fileUploads.push({ file: files.lrc[0]!, usageType: 'lrc' });
        }
        if (files.audio_original && files.audio_original.length > 0) {
            fileUploads.push({
                file: files.audio_original[0]!,
                usageType: 'audio_original',
            });
        }
        if (files.audio_karaoke && files.audio_karaoke.length > 0) {
            fileUploads.push({
                file: files.audio_karaoke[0]!,
                usageType: 'audio_karaoke',
            });
        }

        if (fileUploads.length > 0) {
            await uploadSongFiles(song.id, fileUploads);
        }
    }

    const songWithFiles = await findSongById(song.id);
    return formatSongResponse(songWithFiles);
};

const list = async (query: ListSongQueryDataDto) => {
    const pagination = {
        page: query.page,
        limit: query.limit,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
        ...(query.search ? { search: query.search } : {}),
    };

    const result = await listSongsWithPagination({}, pagination);

    return {
        data: result.data.map(formatSongResponse),
        metadata: result.metadata,
    };
};

const getById = async (id: string) => {
    const song = await findSongById(id);
    if (!song) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Không tìm thấy bài hát');
    }
    return formatSongResponse(song);
};

const listScores = async (songId: string, query: ListSongScoreQueryDataDto) => {
    const song = await findSongById(songId);
    if (!song) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Không tìm thấy bài hát');
    }

    const pagination = {
        page: query.page,
        limit: query.limit,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
    };

    const result = await listSongScoresWithPagination(songId, pagination);

    return {
        data: result.data,
        metadata: result.metadata,
    };
};

const scoreVoice = async (
    songId: string,
    userId: string,
    file: Express.Multer.File
) => {
    const song = await findSongById(songId);
    if (!song) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Không tìm thấy bài hát');
    }

    // Resolve audio_original URL from song files
    const songFiles = (song as any).songFiles || [];
    const audioOriginalFile = songFiles.find(
        (sf: any) => sf.usageType === 'audio_original'
    );
    const referenceAudioUrl =
        audioOriginalFile?.file?.storageUrl ||
        audioOriginalFile?.file?.cdnUrl ||
        null;

    // Create Initial SongScore record (PENDING)
    const pendingScore = await prisma.songScore.create({
        data: {
            songId,
            userId,
            status: 'PROCESSING',
        },
    });

    // Call Python backend asynchronously
    const pythonBackendUrl = process.env.VOCAL_SCORING_BACKEND_URL;
    const backendUrl = process.env.BACKEND_URL;
    const port = process.env.PORT;

    const form = new FormData();
    form.append('audio_file', file.buffer, file.originalname);
    form.append('song_id', songId);
    form.append('song_title', song.title);
    if (referenceAudioUrl) {
        form.append('reference_audio_url', referenceAudioUrl);
    }
    form.append(
        'webhook_url',
        `${backendUrl}:${port}/api/v1/songs/scores/webhook/scoring-result?scoreId=${pendingScore.id}`
    );

    try {
        await axios.post(
            `${pythonBackendUrl}/api/v1/scoring/async-upload`,
            form,
            {
                headers: {
                    ...form.getHeaders(),
                },
            }
        );
    } catch (error: any) {
        await prisma.songScore.update({
            where: { id: pendingScore.id },
            data: { status: 'FAILED', rawResultJson: error.message },
        });
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            `Lỗi khi gọi backend chấm điểm: ${error.response?.data?.detail || error.message}`
        );
    }

    return { scoreId: pendingScore.id, status: pendingScore.status };
};

const getScoreStatus = async (scoreId: string) => {
    const score = await prisma.songScore.findUnique({ where: { id: scoreId } });
    if (!score)
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'Không tìm thấy thông tin chấm điểm'
        );
    return score;
};

const processWebhookResult = async (scoreId: string, pythonResult: any) => {
    const score = await prisma.songScore.findUnique({
        where: { id: scoreId },
        include: { song: true },
    });
    if (!score) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Không tìm thấy score ID');
    }

    if (pythonResult.status === 'FAILED' || pythonResult.error) {
        await prisma.songScore.update({
            where: { id: scoreId },
            data: {
                status: 'FAILED',
                rawResultJson: JSON.stringify(pythonResult),
            },
        });
        return;
    }

    const totalScore = pythonResult.total_score || 0;
    const updatedScore = await prisma.songScore.update({
        where: { id: scoreId },
        data: {
            status: 'COMPLETED',
            totalScore: pythonResult.total_score,
            grade: pythonResult.grade,
            pitchScore: pythonResult.pitch?.score,
            rhythmScore: pythonResult.rhythm?.score,
            stabilityScore: pythonResult.stability?.score,
            dynamicsScore: pythonResult.dynamics?.score,
            processingTimeMs: pythonResult.processing_time_ms,
            rawResultJson: JSON.stringify(pythonResult),
        },
    });

    // Add credits if score is high
    if (totalScore >= 80) {
        await quotaService.addQuota({
            userId: score.userId,
            actionType: 'BONUS',
            creditDelta: 10,
            referenceType: 'song_score',
            referenceId: updatedScore.id,
            description: `Thưởng 10 credit vì đạt điểm cao (${totalScore}) cho bài hát ${score.song?.title || ''}`,
        });
    }
};

export default {
    create,
    list,
    getById,
    listScores,
    scoreVoice,
    getScoreStatus,
    processWebhookResult,
};

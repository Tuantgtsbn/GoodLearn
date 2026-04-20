import { Request, Response } from 'express';
import { SuccessResponse } from '@src/core/ApiResponse';
import {
    CreateSongDataDto,
    ListSongQueryDataDto,
    SongParamsDataDto,
    ListSongScoreQueryDataDto,
} from '@src/dtos/song.dto';
import songService from '@src/services/song.service';

import { CustomError, ErrorType } from '@src/core/Error';

const create = async (req: Request, res: Response) => {
    const body = req.body as CreateSongDataDto;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    const result = await songService.create(body, files);

    return new SuccessResponse(result, 'Tạo bài hát thành công').send(res);
};

const list = async (req: Request, res: Response) => {
    const query = req.query as unknown as ListSongQueryDataDto;
    const result = await songService.list(query);

    return new SuccessResponse(
        result.data,
        'Lấy danh sách bài hát thành công',
        result.metadata
    ).send(res);
};

const getById = async (req: Request, res: Response) => {
    const { id } = req.params as SongParamsDataDto;
    const result = await songService.getById(id);

    return new SuccessResponse(result, 'Lấy thông tin bài hát thành công').send(
        res
    );
};

const listScores = async (req: Request, res: Response) => {
    const { id } = req.params as SongParamsDataDto;
    const query = req.query as unknown as ListSongScoreQueryDataDto;
    const result = await songService.listScores(id, query);

    return new SuccessResponse(
        result.data,
        'Lấy bảng xếp hạng thành công',
        result.metadata
    ).send(res);
};

const scoreVoice = async (req: Request, res: Response) => {
    const { id } = req.params as SongParamsDataDto;
    const userId = req.user!.id;
    const file = req.file;

    if (!file)
        throw new CustomError(
            ErrorType.VALIDATION_ERROR,
            'Audio file is required'
        );

    const result = await songService.scoreVoice(id, userId, file);

    return new SuccessResponse(result, 'Chấm điểm giọng hát thành công').send(
        res
    );
};

const getScoreStatus = async (
    req: Request<{ scoreId: string }>,
    res: Response
) => {
    const { scoreId } = req.params;
    const result = await songService.getScoreStatus(scoreId);
    return new SuccessResponse(result, 'Lấy trạng thái thành công').send(res);
};

const webhookScoringResult = async (req: Request, res: Response) => {
    // python API sends webhook here
    const data = req.body;
    console.log(data);
    const scoreId = req.query.scoreId as string;
    await songService.processWebhookResult(scoreId, data);
    return new SuccessResponse(null, 'Nhận kết quả thành công').send(res);
};

export default {
    create,
    list,
    getById,
    listScores,
    scoreVoice,
    getScoreStatus,
    webhookScoringResult,
};

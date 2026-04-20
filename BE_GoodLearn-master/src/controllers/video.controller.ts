import { Request, Response } from 'express';
import { SuccessResponse } from '@src/core/ApiResponse';
import { ListVideoQueryDataDto, VideoParamsDataDto } from '@src/dtos/video.dto';
import videoService from '@src/services/video.service';

const list = async (req: Request, res: Response) => {
    const query = req.query as unknown as ListVideoQueryDataDto;
    const user = req.user;

    const result = await videoService.list(query, user?.id);

    return new SuccessResponse(
        result.data,
        'Lấy danh sách video thành công',
        result.metadata
    ).send(res);
};

const getById = async (req: Request, res: Response) => {
    const { id } = req.params as VideoParamsDataDto;
    const user = req.user;

    const result = await videoService.getById(id, user?.id);

    return new SuccessResponse(result, 'Lấy chi tiết video thành công').send(
        res
    );
};

const share = async (req: Request, res: Response) => {
    const { id } = req.params as VideoParamsDataDto;
    const user = req.user!;

    const result = await videoService.share(id, user.id);

    return new SuccessResponse(result, 'Chia sẻ video thành công').send(res);
};

const unshare = async (req: Request, res: Response) => {
    const { id } = req.params as VideoParamsDataDto;
    const user = req.user!;

    const result = await videoService.unshare(id, user.id);

    return new SuccessResponse(result, 'Ẩn video thành công').send(res);
};

export default {
    list,
    getById,
    share,
    unshare,
};

import { Request, Response } from 'express';
import { SuccessResponse } from '@src/core/ApiResponse';
import {
    CreateFlashcardSetDataDto,
    ListFlashcardSetQueryDataDto,
    FlashcardSetParamsDataDto,
} from '@src/dtos/flashcard.dto';
import flashcardService from '@src/services/flashcard.service';

const create = async (req: Request, res: Response) => {
    const body = req.body as CreateFlashcardSetDataDto;
    const user = req.user!;

    const result = await flashcardService.create(body, user.id);

    return new SuccessResponse(result, 'Tạo bộ thẻ flashcard thành công').send(
        res
    );
};

const list = async (req: Request, res: Response) => {
    const query = req.query as unknown as ListFlashcardSetQueryDataDto;
    const user = req.user;

    const result = await flashcardService.list(query, user?.id);

    return new SuccessResponse(
        result.data,
        'Lấy danh sách bộ thẻ thành công',
        result.metadata
    ).send(res);
};

const getById = async (req: Request, res: Response) => {
    const { id } = req.params as FlashcardSetParamsDataDto;
    const user = req.user;

    const result = await flashcardService.getById(id, user?.id);

    return new SuccessResponse(
        result,
        'Lấy chi tiết bộ thẻ flashcard thành công'
    ).send(res);
};

const share = async (req: Request, res: Response) => {
    const { id } = req.params as FlashcardSetParamsDataDto;
    const user = req.user!;

    const result = await flashcardService.share(id, user.id);

    return new SuccessResponse(result, 'Chia sẻ bộ thẻ thành công').send(res);
};

const unshare = async (req: Request, res: Response) => {
    const { id } = req.params as FlashcardSetParamsDataDto;
    const user = req.user!;

    const result = await flashcardService.unshare(id, user.id);

    return new SuccessResponse(result, 'Ẩn bộ thẻ thành công').send(res);
};

export default {
    create,
    list,
    getById,
    share,
    unshare,
};

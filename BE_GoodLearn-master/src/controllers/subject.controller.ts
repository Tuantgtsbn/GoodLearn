import { SuccessResponse } from '@src/core/ApiResponse';
import asyncHandler from '@src/helpers/asyncHandler';
import subjectService from '@src/services/subject.service';
import { Request, Response } from 'express';

const getListSubjects = asyncHandler(async (req: Request, res: Response) => {
    const data = await subjectService.getListSubjects(req.query);
    return new SuccessResponse(
        data.data,
        'Lấy danh sách môn học thành công',
        data.metadata
    ).send(res);
});

export default {
    getListSubjects,
};

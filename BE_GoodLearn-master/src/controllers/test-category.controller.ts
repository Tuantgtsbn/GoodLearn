import { SuccessResponse } from '@src/core/ApiResponse';
import asyncHandler from '@src/helpers/asyncHandler';
import testCategoryService from '@src/services/test-category.service';
import { Request, Response } from 'express';

const getListTestCategories = asyncHandler(
    async (req: Request, res: Response) => {
        const data = await testCategoryService.getListTestCategories(req.query);
        return new SuccessResponse(
            data.data,
            'Lấy danh sách danh mục kiểm tra thành công',
            data.metadata
        ).send(res);
    }
);

export default {
    getListTestCategories,
};

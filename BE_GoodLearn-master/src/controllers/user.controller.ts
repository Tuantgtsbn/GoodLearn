import { Request, Response } from 'express';
import asyncHandler from '@src/helpers/asyncHandler';
import { SuccessResponse } from '@src/core/ApiResponse';
import userService from '@src/services/user.service';
import { TokenPayload } from '@src/middleware/auth.middleware';

const updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as TokenPayload;
    const result = await userService.updateProfile(user.id, req.body, req.file);

    return new SuccessResponse(
        result,
        'Cập nhật thông tin cá nhân thành công'
    ).send(res);
});

const getUserQuota = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as TokenPayload;
    const result = await userService.getUserQuota(user.id);

    return new SuccessResponse(result, 'Lấy thông tin quota thành công').send(
        res
    );
});

export default {
    updateProfile,
    getUserQuota,
};

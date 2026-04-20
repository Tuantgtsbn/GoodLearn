import { Request, Response } from 'express';
import prisma from '../config/prisma';
import {
    InternalErrorResponse,
    NotFoundResponse,
    SuccessResponse,
} from '@src/core/ApiResponse';

const getListPackage = async (req: Request, res: Response) => {
    const { role } = req.user || {};

    const whereClause = role === 'admin' ? {} : { isActive: true };

    try {
        const packages = await prisma.package.findMany({
            where: whereClause,
            orderBy: {
                createdAt: 'asc',
            },
        });

        return new SuccessResponse(
            packages,
            'Get list package successfully'
        ).send(res);
    } catch (error) {
        console.error('Error fetching packages:', error);
        return new InternalErrorResponse(
            'An error occurred while fetching packages'
        ).send(res);
    }
};

const getDetailPackage = async (
    req: Request<{ packageId: string }, {}>,
    res: Response
) => {
    const { packageId } = req.params;

    const userRole = req.user?.role || 'guest';
    const whereClause =
        userRole === 'admin' ? { packageId } : { packageId, isActive: true };

    try {
        const packageInfor = await prisma.package.findUnique({
            where: whereClause,
        });

        if (!packageInfor) {
            return new NotFoundResponse('Package not found').send(res);
        }

        return new SuccessResponse(
            packageInfor,
            'Get package detail successfully'
        ).send(res);
    } catch (error) {
        console.error('Error fetching package detail:', error);
        return new InternalErrorResponse(
            'An error occurred while fetching package detail'
        ).send(res);
    }
};

export default {
    getListPackage,
    getDetailPackage,
};

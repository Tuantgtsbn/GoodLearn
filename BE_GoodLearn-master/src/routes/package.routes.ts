import { Router } from 'express';
import packageController from '@src/controllers/package.controller';
import asyncHandler from '@src/helpers/asyncHandler';
const router = Router();

router.get('/', asyncHandler(packageController.getListPackage));
router.get(
    '/:packageId',
    asyncHandler(packageController.getDetailPackage as any)
);

export default router;

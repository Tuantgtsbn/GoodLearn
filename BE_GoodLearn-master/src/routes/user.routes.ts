import { Router } from 'express';
import userController from '@src/controllers/user.controller';
import { authenticateToken } from '@src/middleware/auth.middleware';
import { validateDto } from '@src/middleware/validatation.middleware';
import { UpdateUserDto } from '@src/dtos/user.dto';
import { createMulterUpload } from '@src/config/multer';

const router = Router();

const uploadAvatar = createMulterUpload({
    fileSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
});

/**
 * @swagger
 * /api/v1/users/me:
 *   patch:
 *     summary: Cập nhật thông tin cá nhân
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *               username:
 *                 type: string
 *               fullName:
 *                 type: string
 *               gender:
 *                 type: string
 *                 enum: [MALE, FEMALE, OTHER]
 *               phone:
 *                 type: string
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               bio:
 *                 type: string
 *               gradeLevel:
 *                 type: integer
 *               address:
 *                 type: object
 *                 properties:
 *                   detail:
 *                     type: string
 *                   ward:
 *                     type: string
 *                   district:
 *                     type: string
 *                   city:
 *                     type: string
 *                   country:
 *                     type: string
 *     responses:
 *       200:
 *         description: Thành công
 */
router.patch(
    '/me',
    authenticateToken(),
    uploadAvatar.single('avatar'),
    validateDto(UpdateUserDto),
    userController.updateProfile
);

/**
 * @swagger
 * /api/v1/users/me/quota:
 *   get:
 *     summary: Lấy thông tin quota của người dùng đang đăng nhập
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserQuotaSuccessResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/me/quota', authenticateToken(), userController.getUserQuota);

export default router;

import { Request, Response } from 'express';
import prisma from '../config/prisma';
import {
    AuthFailureResponse,
    NotFoundResponse,
    SuccessResponse,
} from '@src/core/ApiResponse';
// import { emailQueue } from "@src/config/queue";
import { SEPAY_SECRET_KEY } from '@src/config/constants';
import quotaService from '@src/services/quota.service';
import { paymentService } from '@src/services/payment.service';
import { TokenPayload } from '@src/middleware/auth.middleware';
import { GetPaymentsQueryDto } from '@src/dtos/payment.dto';

type OrderPayload = {
    packageId: string;
};

const ORDER_CODE_REGEX = /DH\d{8,}/i;

const pickString = (...values: unknown[]): string | null => {
    for (const value of values) {
        if (typeof value === 'string' && value.trim().length > 0) {
            return value.trim();
        }
    }

    return null;
};

const extractOrderCode = (data: Record<string, unknown>): string | null => {
    const explicitCode = pickString(data.code);
    if (explicitCode) {
        return explicitCode;
    }

    const candidateText = pickString(
        data.description,
        data.content,
        data.transactionContent,
        data.transferContent
    );

    if (!candidateText) {
        return null;
    }

    const match = candidateText.match(ORDER_CODE_REGEX);
    return match ? match[0].toUpperCase() : null;
};

const extractWebhookTxCode = (data: Record<string, unknown>): string | null => {
    return pickString(
        data.referenceCode,
        data.referenceNumber,
        data.transactionId,
        data.id,
        data.code
    );
};

const initOrder = async (req: Request<{}, {}, OrderPayload>, res: Response) => {
    const { packageId } = req.body;
    const userId = req.user?.id;

    if (!userId) {
        return new AuthFailureResponse('Unauthorized').send(res);
    }

    const packageInfor = await prisma.package.findUnique({
        where: {
            packageId: packageId,
        },
    });

    console.log(packageInfor);

    if (!packageInfor) {
        return new NotFoundResponse('Package not found').send(res);
    }

    const order = await prisma.orderPackage.create({
        data: {
            amountPaid: packageInfor.price,
            packageId,
            paymentMethod: 'QR',
            userId,
            paymentStatus: 'PENDING',
            code: `DH${Date.now()}${Math.floor(Math.random() * 1000)}`,
        },
    });

    await prisma.transactions.create({
        data: {
            orderId: order.orderId,
            gateway: 'QR',
            accountNumber: String(order.amountPaid),
            amountIn: 0,
            amountOut: 0,
            code: `INIT_PAYMENT_${order.orderId}`,
            transactionContent: `Init payment for order ${order.orderId} with amount ${order.amountPaid}`,
        },
    });

    const stk = process.env.SEPAY_BANK_ACCOUNT || '63943353666';
    const bank = process.env.SEPAY_BANK_CODE || 'TPBank';
    const amount = 5000;
    const message = order.code;
    const linkQR = `https://qr.sepay.vn/img?acc=${encodeURIComponent(stk)}&bank=${encodeURIComponent(bank)}&amount=${amount}&des=${encodeURIComponent(message)}`;

    return new SuccessResponse(
        {
            linkQR: linkQR,
            orderId: order.orderId,
            amount: order.amountPaid,
        },
        'Init payment successfully'
    ).send(res);
};

const getOrderStatus = async (
    req: Request<{ orderId: string }>,
    res: Response
) => {
    const { orderId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
        return new AuthFailureResponse('Unauthorized').send(res);
    }

    const order = await prisma.orderPackage.findUnique({
        where: {
            orderId: orderId,
        },
    });

    if (!order) {
        return new NotFoundResponse('Order not found').send(res);
    }

    if (order.userId !== userId) {
        return new AuthFailureResponse('Unauthorized').send(res);
    }

    return new SuccessResponse(
        {
            orderId: order.orderId,
            paymentStatus: order.paymentStatus,
        },
        'Get order status successfully'
    ).send(res);
};

const webhookOrder = async (req: Request, res: Response) => {
    // Handle webhook from payment gateway here
    // Update order status based on the webhook data
    // Xác thực API Key
    const data = req.body as Record<string, unknown>;
    if (req.headers['authorization'] !== `Bearer ${SEPAY_SECRET_KEY}`) {
        return new AuthFailureResponse('Unauthorized').send(res);
    }

    const incomingOrderCode = extractOrderCode(data);
    const incomingTxCode = extractWebhookTxCode(data) || incomingOrderCode;

    if (!incomingOrderCode || !incomingTxCode) {
        return new SuccessResponse(
            {},
            'Missing required transaction or order code'
        ).send(res);
    }

    // Kiểm tra trùng lặp
    const existingTransaction = await prisma.transactions.findFirst({
        where: {
            code: incomingTxCode,
        },
    });

    if (existingTransaction) {
        return new SuccessResponse({}, 'Duplicate transaction').send(res);
    }

    let matchedOrderId: string | null = null;
    const matchedOrder = await prisma.orderPackage.findFirst({
        where: {
            code: incomingOrderCode,
        },
    });

    matchedOrderId = matchedOrder?.orderId || null;

    if (!matchedOrderId) {
        return new SuccessResponse(
            {},
            'Order not found for this payment code'
        ).send(res);
    }

    try {
        await prisma.transactions.create({
            data: {
                orderId: matchedOrderId,
                gateway: pickString(data.gateway) || 'SEPAY',
                accountNumber: String(data.accountNumber || ''),
                amountIn: Number(data.transferAmount || 0),
                code: incomingTxCode,
                transactionContent: pickString(
                    data.description,
                    data.content,
                    data.transactionContent
                ),
                referenceNumber: pickString(
                    data.referenceCode,
                    data.referenceNumber
                ),
                subAccount: pickString(data.subAccount),
                body:
                    typeof data.content === 'string'
                        ? data.content
                        : JSON.stringify(data),
                transactionDate: data.transactionDate
                    ? new Date(String(data.transactionDate))
                    : new Date(),
            },
        });
    } catch (error: unknown) {
        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            (error as { code?: string }).code === 'P2002'
        ) {
            return new SuccessResponse({}, 'Duplicate transaction').send(res);
        }

        throw error;
    }

    if (data.transferType === 'in') {
        const order = await prisma.orderPackage.findFirst({
            where: {
                orderId: matchedOrderId,
                paymentStatus: {
                    in: ['UNPAID', 'PENDING'],
                },
            },
            include: {
                user: {
                    select: {
                        email: true,
                        fullName: true,
                    },
                },
                package: {
                    select: {
                        name: true,
                    },
                },
            },
        });

        if (!order) {
            return new SuccessResponse(
                {},
                'Order not found for this payment code'
            ).send(res);
        }

        const transferAmount = Number(data.transferAmount || 0);
        const requiredAmount = Number(order.amountPaid);

        if (transferAmount >= requiredAmount) {
            const updateResult = await prisma.orderPackage.updateMany({
                where: {
                    orderId: order.orderId,
                    paymentStatus: {
                        in: ['UNPAID', 'PENDING'],
                    },
                },
                data: {
                    paymentStatus: 'PAID',
                },
            });

            // Update UserQuota and create QuotaLedger after successful payment
            if (updateResult.count > 0) {
                try {
                    await quotaService.updateQuotaAfterPackagePurchase({
                        userId: order.userId,
                        orderId: order.orderId,
                        packageId: order.packageId,
                    });
                } catch (error) {
                    console.error(
                        'Failed to update quota after payment:',
                        error
                    );
                    // Log error but don't fail the webhook response
                    // since payment is already marked as PAID
                }
            }

            // if (updateResult.count > 0 && order.user?.email) {
            //     void emailQueue.add(
            //         "payment-success-email",
            //         {
            //             to: order.user.email,
            //             customerName: order.user.fullName || "bạn",
            //             orderCode: order.code,
            //             orderId: order.orderId,
            //             packageName: order.package.name,
            //             amountPaid: Number(order.amountPaid)
            //         },
            //         {
            //             attempts: 3,
            //             backoff: {
            //                 type: "exponential",
            //                 delay: 2000
            //             },
            //             removeOnComplete: true,
            //             removeOnFail: 50
            //         }
            //     ).catch((err) => {
            //         console.error("Failed to enqueue payment confirmation email", err);
            //     });
            // }
        }

        return new SuccessResponse({}, 'Payment processed successfully').send(
            res
        );
    }

    return new SuccessResponse({}, 'Ignored non-incoming transaction').send(
        res
    );
};

/**
 * Get payments list
 * @param req - Express request
 * @param res - Express response
 */
const getPayments = async (req: Request, res: Response) => {
    const user = req.user as TokenPayload;
    const query = req.query as GetPaymentsQueryDto;

    const result = await paymentService.getPaymentsList(user.id, query);

    return new SuccessResponse(
        result.data,
        'Lấy danh sách thanh toán thành công',
        result.metadata
    ).send(res);
};

export default {
    initOrder,
    getOrderStatus,
    webhookOrder,
    getPayments,
};

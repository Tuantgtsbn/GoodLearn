import { z } from 'zod';

// Query parameters for getting payments list
export const GetPaymentsQueryDto = z.object({
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('10'),
    sortBy: z.string().optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    paymentStatus: z
        .enum(['UNPAID', 'PENDING', 'PAID', 'CANCELED', 'FAILED', 'REFUNDED'])
        .optional(),
    search: z.string().optional(),
});

export type GetPaymentsQueryDto = z.infer<typeof GetPaymentsQueryDto>;

// Transaction response DTO
export const TransactionResponseDto = z.object({
    id: z.number(),
    gateway: z.string(),
    transactionDate: z.date(),
    accountNumber: z.string().nullable(),
    subAccount: z.string().nullable(),
    amountIn: z.string(),
    amountOut: z.string(),
    accumulated: z.string(),
    code: z.string().nullable(),
    transactionContent: z.string().nullable(),
    referenceNumber: z.string().nullable(),
    createdAt: z.date(),
});

export type TransactionResponseDto = z.infer<typeof TransactionResponseDto>;

// Package response DTO
export const PackageResponseDto = z.object({
    packageId: z.string(),
    name: z.string(),
    type: z.enum(['FREE', 'BASIC', 'PREMIUM']),
    isPopular: z.boolean(),
    price: z.number(),
    discountPrice: z.number().nullable(),
    unitPrice: z.string(),
    maxCredits: z.number(),
    maxCreateVideos: z.number(),
    maxChatMessages: z.number().nullable(),
    maxFlashcards: z.number(),
    maxVoiceCalls: z.number(),
    bonusCredits: z.number(),
    canShareContent: z.boolean(),
    description: z.string().nullable(),
    isActive: z.boolean(),
});

export type PackageResponseDto = z.infer<typeof PackageResponseDto>;

// OrderPackage response DTO with related data
export const OrderPackageResponseDto = z.object({
    orderId: z.string(),
    code: z.string(),
    userId: z.string(),
    packageId: z.string(),
    paymentMethod: z.string(),
    amountPaid: z.string(),
    paymentStatus: z.enum([
        'UNPAID',
        'PENDING',
        'PAID',
        'CANCELED',
        'FAILED',
        'REFUNDED',
    ]),
    createdAt: z.date(),
    package: PackageResponseDto.optional(),
    transactions: z.array(TransactionResponseDto).optional(),
});

export type OrderPackageResponseDto = z.infer<typeof OrderPackageResponseDto>;

import prisma from '@src/config/prisma';
import { CustomError, ErrorType } from '@src/core/Error';
import { QuotaActionType } from '@prisma/client';

interface QuotaDeltaParams {
    creditDelta?: number;
    chatMessageDelta?: number;
    flashcardDelta?: number;
    createVideoDelta?: number;
    voiceCallDelta?: number;
}

interface AddQuotaParams extends QuotaDeltaParams {
    userId: string;
    actionType: QuotaActionType;
    referenceType?: string;
    referenceId?: string;
    description?: string;
}

interface ConsumeQuotaParams extends QuotaDeltaParams {
    userId: string;
    actionType:
        | 'CHAT_USAGE'
        | 'VIDEO_USAGE'
        | 'FLASHCARD_USAGE'
        | 'QUIZ_REWARD';
    referenceType?: string;
    referenceId?: string;
    description?: string;
}

class QuotaService {
    /**
     * Add quota to user (for package purchase, bonus, etc)
     * Increments both total and remaining quotas
     */
    async addQuota(params: AddQuotaParams) {
        const {
            userId,
            actionType,
            creditDelta = 0,
            chatMessageDelta = 0,
            flashcardDelta = 0,
            createVideoDelta = 0,
            voiceCallDelta = 0,
            referenceType,
            referenceId,
            description,
        } = params;

        return await prisma.$transaction(async (tx) => {
            // 1. Validate user exists
            const user = await tx.user.findUnique({
                where: { id: userId },
            });

            if (!user) {
                throw new CustomError(ErrorType.NOT_FOUND, 'User not found');
            }

            // 2. Update or create UserQuota
            const updatedQuota = await tx.userQuota.upsert({
                where: { userId },
                update: {
                    totalCredits: { increment: creditDelta },
                    remainingCredits: { increment: creditDelta },
                    totalChatMessages: { increment: chatMessageDelta },
                    remainingChatMessages: { increment: chatMessageDelta },
                    totalFlashcards: { increment: flashcardDelta },
                    remainingFlashcards: { increment: flashcardDelta },
                    totalCreateVideos: { increment: createVideoDelta },
                    remainingCreateVideos: { increment: createVideoDelta },
                    totalVoiceCalls: { increment: voiceCallDelta },
                    remainingVoiceCalls: { increment: voiceCallDelta },
                    updatedAt: new Date(),
                },
                create: {
                    userId,
                    totalCredits: creditDelta,
                    remainingCredits: creditDelta,
                    totalChatMessages: chatMessageDelta,
                    remainingChatMessages: chatMessageDelta,
                    totalFlashcards: flashcardDelta,
                    remainingFlashcards: flashcardDelta,
                    totalCreateVideos: createVideoDelta,
                    remainingCreateVideos: createVideoDelta,
                    totalVoiceCalls: voiceCallDelta,
                    remainingVoiceCalls: voiceCallDelta,
                },
            });

            // 3. Create QuotaLedger record for audit trail
            const ledgerRecord = await tx.quotaLedger.create({
                data: {
                    userId,
                    actionType,
                    creditDelta,
                    chatMessageDelta,
                    flashcardDelta,
                    createVideoDelta,
                    voiceCallDelta,
                    referenceType: referenceType ?? null,
                    referenceId: referenceId ?? null,
                    description: description ?? null,
                },
            });

            return {
                quota: updatedQuota,
                ledger: ledgerRecord,
            };
        });
    }

    /**
     * Consume/Use quota (for chat, video, flashcard usage, etc)
     * Decrements only remaining quotas
     */
    async consumeQuota(params: ConsumeQuotaParams) {
        const {
            userId,
            actionType,
            creditDelta = 0,
            chatMessageDelta = 0,
            flashcardDelta = 0,
            createVideoDelta = 0,
            voiceCallDelta = 0,
            referenceType,
            referenceId,
            description,
        } = params;

        return await prisma.$transaction(async (tx) => {
            // 1. Get current quota
            const quota = await tx.userQuota.findUnique({
                where: { userId },
            });

            if (!quota) {
                throw new CustomError(
                    ErrorType.NOT_FOUND,
                    'User quota not found'
                );
            }

            // 2. Validate sufficient remaining quota
            if (creditDelta > 0 && quota.remainingCredits < creditDelta) {
                throw new CustomError(
                    ErrorType.VALIDATION_ERROR,
                    'Insufficient credits'
                );
            }
            if (
                chatMessageDelta > 0 &&
                quota.remainingChatMessages < chatMessageDelta
            ) {
                throw new CustomError(
                    ErrorType.VALIDATION_ERROR,
                    'Insufficient chat messages'
                );
            }
            if (
                flashcardDelta > 0 &&
                quota.remainingFlashcards < flashcardDelta
            ) {
                throw new CustomError(
                    ErrorType.VALIDATION_ERROR,
                    'Insufficient flashcards'
                );
            }
            if (
                createVideoDelta > 0 &&
                quota.remainingCreateVideos < createVideoDelta
            ) {
                throw new CustomError(
                    ErrorType.VALIDATION_ERROR,
                    'Insufficient video creation quota'
                );
            }
            if (
                voiceCallDelta > 0 &&
                quota.remainingVoiceCalls < voiceCallDelta
            ) {
                throw new CustomError(
                    ErrorType.VALIDATION_ERROR,
                    'Insufficient voice calls'
                );
            }

            // 3. Update UserQuota - decrement remaining only
            const updatedQuota = await tx.userQuota.update({
                where: { userId },
                data: {
                    usedCredits: { increment: creditDelta },
                    remainingCredits: { decrement: creditDelta },
                    usedChatMessages: { increment: chatMessageDelta },
                    remainingChatMessages: { decrement: chatMessageDelta },
                    usedFlashcards: { increment: flashcardDelta },
                    remainingFlashcards: { decrement: flashcardDelta },
                    usedCreateVideos: { increment: createVideoDelta },
                    remainingCreateVideos: { decrement: createVideoDelta },
                    usedVoiceCalls: { increment: voiceCallDelta },
                    remainingVoiceCalls: { decrement: voiceCallDelta },
                    updatedAt: new Date(),
                },
            });

            // 4. Create QuotaLedger record - store negative deltas for consumption
            const ledgerRecord = await tx.quotaLedger.create({
                data: {
                    userId,
                    actionType,
                    creditDelta: -creditDelta,
                    chatMessageDelta: -chatMessageDelta,
                    flashcardDelta: -flashcardDelta,
                    createVideoDelta: -createVideoDelta,
                    voiceCallDelta: -voiceCallDelta,
                    referenceType: referenceType ?? null,
                    referenceId: referenceId ?? null,
                    description: description ?? null,
                },
            });

            return {
                quota: updatedQuota,
                ledger: ledgerRecord,
            };
        });
    }

    /**
     * Refund quota (reverse consumption)
     */
    async refundQuota(params: AddQuotaParams) {
        const {
            userId,
            creditDelta = 0,
            chatMessageDelta = 0,
            flashcardDelta = 0,
            createVideoDelta = 0,
            voiceCallDelta = 0,
            referenceType,
            referenceId,
            description,
        } = params;

        return await prisma.$transaction(async (tx) => {
            // 1. Get current quota
            const quota = await tx.userQuota.findUnique({
                where: { userId },
            });

            if (!quota) {
                throw new CustomError(
                    ErrorType.NOT_FOUND,
                    'User quota not found'
                );
            }

            // 2. Update UserQuota - decrement used, increment remaining
            const updatedQuota = await tx.userQuota.update({
                where: { userId },
                data: {
                    usedCredits: { decrement: creditDelta },
                    remainingCredits: { increment: creditDelta },
                    usedChatMessages: { decrement: chatMessageDelta },
                    remainingChatMessages: { increment: chatMessageDelta },
                    usedFlashcards: { decrement: flashcardDelta },
                    remainingFlashcards: { increment: flashcardDelta },
                    usedCreateVideos: { decrement: createVideoDelta },
                    remainingCreateVideos: { increment: createVideoDelta },
                    usedVoiceCalls: { decrement: voiceCallDelta },
                    remainingVoiceCalls: { increment: voiceCallDelta },
                    updatedAt: new Date(),
                },
            });

            // 3. Create QuotaLedger record
            const ledgerRecord = await tx.quotaLedger.create({
                data: {
                    userId,
                    actionType: 'REFUND',
                    creditDelta,
                    chatMessageDelta,
                    flashcardDelta,
                    createVideoDelta,
                    voiceCallDelta,
                    referenceType: referenceType ?? null,
                    referenceId: referenceId ?? null,
                    description: description ?? null,
                },
            });

            return {
                quota: updatedQuota,
                ledger: ledgerRecord,
            };
        });
    }

    /**
     * Admin adjust quota
     */
    async adminAdjustQuota(params: AddQuotaParams) {
        return await this.addQuota({
            ...params,
            actionType: 'ADMIN_ADJUSTMENT',
        });
    }

    /**
     * Expire quota
     */
    async expireQuota(params: Omit<AddQuotaParams, 'actionType'>) {
        return await this.addQuota({
            ...params,
            actionType: 'EXPIRATION',
        });
    }

    /**
     * Update quota after package purchase
     * Convenience method that handles full purchase flow
     */
    async updateQuotaAfterPackagePurchase({
        userId,
        orderId,
        packageId,
    }: {
        userId: string;
        orderId: string;
        packageId: string;
    }) {
        return await prisma.$transaction(async (tx) => {
            // 1. Fetch package details
            const packageInfo = await tx.package.findUnique({
                where: { packageId },
            });

            if (!packageInfo) {
                throw new CustomError(ErrorType.NOT_FOUND, 'Package not found');
            }

            // 2. Use addQuota through transaction context
            const result = await this.addQuota({
                userId,
                actionType: 'PACKAGE_PURCHASE',
                creditDelta: packageInfo.maxCredits,
                chatMessageDelta: packageInfo.maxChatMessages || 0,
                flashcardDelta: packageInfo.maxFlashcards,
                createVideoDelta: packageInfo.maxCreateVideos,
                voiceCallDelta: packageInfo.maxVoiceCalls,
                referenceType: 'order',
                referenceId: orderId,
                description: `Purchased ${packageInfo.name} package`,
            });

            return {
                ...result,
                package: packageInfo,
            };
        });
    }

    /**
     * Get user quota with validation
     */
    async getUserQuota(userId: string) {
        const quota = await prisma.userQuota.findUnique({
            where: { userId },
        });

        if (!quota) {
            throw new CustomError(ErrorType.NOT_FOUND, 'User quota not found');
        }

        return quota;
    }

    /**
     * Check if user has sufficient quota
     */
    async hasQuota(userId: string, params: QuotaDeltaParams): Promise<boolean> {
        const quota = await prisma.userQuota.findUnique({
            where: { userId },
        });

        if (!quota) return false;

        return (
            (params.creditDelta === undefined ||
                quota.remainingCredits >= params.creditDelta) &&
            (params.chatMessageDelta === undefined ||
                quota.remainingChatMessages >= params.chatMessageDelta) &&
            (params.flashcardDelta === undefined ||
                quota.remainingFlashcards >= params.flashcardDelta) &&
            (params.createVideoDelta === undefined ||
                quota.remainingCreateVideos >= params.createVideoDelta) &&
            (params.voiceCallDelta === undefined ||
                quota.remainingVoiceCalls >= params.voiceCallDelta)
        );
    }

    /**
     * Get quota ledger history for a user
     */
    async getQuotaLedgerHistory(
        userId: string,
        limit: number = 20,
        offset: number = 0
    ) {
        const [ledgers, total] = await Promise.all([
            prisma.quotaLedger.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                take: limit,
                skip: offset,
            }),
            prisma.quotaLedger.count({
                where: { userId },
            }),
        ]);

        return {
            data: ledgers,
            total,
            limit,
            offset,
        };
    }
}

export default new QuotaService();

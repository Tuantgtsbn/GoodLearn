import { ENABLE_QUOTA_ENFORCEMENT } from '@src/config/constants';

export const QUOTA_COSTS = {
    CHAT_MESSAGE: 1,
    VIDEO_GENERATION: 1,
    FLASHCARD_GENERATION: 1,
} as const;

export const isQuotaEnabled = () => ENABLE_QUOTA_ENFORCEMENT;

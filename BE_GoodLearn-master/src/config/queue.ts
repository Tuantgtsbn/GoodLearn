import { JobsOptions, Queue } from 'bullmq';
import redis from './redis';

export const VIDEO_QUEUE_NAME = 'ai-video-queue';
export const FLASHCARD_QUEUE_NAME = 'ai-flashcard-queue';

export type VideoQueueJobData = {
    generationJobId: string;
    userId: string;
    topic: string;
    style: 'educational' | 'storytelling' | 'funny';
    duration: number;
    language: string;
    conversationId: string;
    toolCallId: string;
};

export type FlashcardQueueJobData = {
    generationJobId: string;
    userId: string;
    topic: string;
    num_cards: number;
    difficulty: 'easy' | 'medium' | 'hard';
    language: string;
    prompt: string;
    conversationId: string;
    toolCallId: string;
};

export const videoQueue = new Queue<VideoQueueJobData>(VIDEO_QUEUE_NAME, {
    connection: redis,
});

export const flashcardQueue = new Queue<FlashcardQueueJobData>(
    FLASHCARD_QUEUE_NAME,
    {
        connection: redis,
    }
);

const defaultVideoJobOptions: JobsOptions = {
    attempts: 3,
    backoff: {
        type: 'exponential',
        delay: 5000,
    },
    removeOnComplete: {
        age: 60 * 60 * 24,
        count: 200,
    },
    removeOnFail: {
        age: 60 * 60 * 24 * 7,
        count: 1000,
    },
};

const defaultFlashcardJobOptions: JobsOptions = {
    attempts: 3,
    backoff: {
        type: 'exponential',
        delay: 3000,
    },
    removeOnComplete: {
        age: 60 * 60 * 24,
        count: 500,
    },
    removeOnFail: {
        age: 60 * 60 * 24 * 7,
        count: 1000,
    },
};

export const enqueueVideoGenerationJob = async (
    data: VideoQueueJobData,
    options: JobsOptions = {}
) => {
    return videoQueue.add('generate-video', data, {
        ...defaultVideoJobOptions,
        ...options,
    });
};

export const enqueueFlashcardGenerationJob = async (
    data: FlashcardQueueJobData,
    options: JobsOptions = {}
) => {
    return flashcardQueue.add('generate-flashcard', data, {
        ...defaultFlashcardJobOptions,
        ...options,
    });
};

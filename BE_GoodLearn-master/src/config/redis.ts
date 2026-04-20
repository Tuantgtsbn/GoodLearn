import Redis from 'ioredis';

if (process.env.NODE_ENV !== 'production') {
    const { config } = await import('dotenv');
    config({
        path: `.env.${process.env.NODE_ENV || 'development'}`,
    });
}

const redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT as string) || 6379,
    password: process.env.REDIS_PASSWORD,

    // BullMQ requires maxRetriesPerRequest to be null
    maxRetriesPerRequest: null,
    enableReadyCheck: true,

    retryStrategy(times) {
        const delay = Math.min(times * 100, 3000);
        return delay;
    },

    reconnectOnError(err) {
        const targetErrors = ['READONLY', 'ECONNRESET'];
        return targetErrors.some((e) => err.message.includes(e));
    },
});

// events
redis.on('connect', () => {
    console.log('Redis connected');
});

redis.on('ready', () => {
    console.log('Redis ready');
});

redis.on('error', (err) => {
    console.error('Redis error:', err);
});

redis.on('close', () => {
    console.warn('Redis connection closed');
});

export default redis;

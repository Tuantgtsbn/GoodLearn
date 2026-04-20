import { Request } from 'express';
import { RateLimiterRedis } from 'rate-limiter-flexible';
import redis from './redis.js';

export const loginLimiter = new RateLimiterRedis({
    storeClient: redis,
    keyPrefix: 'rl:login',
    points: 5,
    duration: 60,
    blockDuration: 300,
});

export const apiLimiter = new RateLimiterRedis({
    storeClient: redis,
    keyPrefix: 'rl:api',
    points: 100,
    duration: 60,
});

export const passwordResetLimiter = new RateLimiterRedis({
    storeClient: redis,
    keyPrefix: 'rl:password-reset',
    points: 3,
    duration: 3600,
    blockDuration: 7200,
});

export const generateKeyRateLimit = (req: Request) => {
    const user = req.user ? req.user.id : req.ip;
    return `${user}:${req.method}:${req.route?.path}`;
};

export const createRateLimiter = (limiter, keyFn) => {
    return async (req, res, next) => {
        try {
            const key = keyFn(req);
            await limiter.consume(key);
            next();
        } catch (rejRes: any) {
            res.status(429).json({
                message: 'Too many requests',
                retryAfter: Math.ceil(rejRes.msBeforeNext / 1000),
            });
        }
    };
};

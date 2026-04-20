import dotenv from 'dotenv';

if (process.env.NODE_ENV !== 'production') {
    dotenv.config({
        path: `.env.${process.env.NODE_ENV || 'development'}`,
    });
}

import prisma from '@src/config/prisma';
import app from './app';
import { PORT, BACKEND_URL } from './config/constants';
// import redis from './config/redis';

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
});

process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
    process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down gracefully...');
    await prisma.$disconnect();
    // await redis.quit();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('Shutting down gracefully...');
    await prisma.$disconnect();
    // await redis.quit();
    process.exit(0);
});

app.listen(PORT, () => {
    console.log(`Server is running on at ${BACKEND_URL}:${PORT}`);
    console.log(`Swagger docs at ${BACKEND_URL}:${PORT}/api/v1/api-docs`);
    console.log(`Health check at available at ${BACKEND_URL}:${PORT}/`);
});

import express from 'express';
import router from './routes';
import cors from 'cors';
import { specs, swaggerUi, swaggerUiOptions } from '@src/config/swagger';
// import { CORS_URL, NODE_ENV } from './config/constants';
import path from 'path';
import errorHandler from './middleware/error.middleware';
import { fileURLToPath } from 'url';
import { timezoneMiddleware } from './middleware/timezone.middleware';
import redis from './config/redis';
import prisma from './config/prisma';
import { minioClient } from './config/minioClient';
import { initBucket } from './helpers/upload';

try {
    await initBucket();
} catch (err) {
    console.error('Failed to initialize MinIO bucket:', err);
    process.exit(1);
}

const app = express();
app.set('trust proxy', 1); // trust first proxy (for correct client IP in req.ip)

app.set('query parser', 'extended'); // Use qs for query parsing to support nested objects and arrays

app.use(
    cors({
        origin: '*',
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    })
);
app.use(
    express.json({
        limit: '10mb',
    })
);

// Serve OpenAPI spec as JSON (for Postman import)
app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.send(specs);
});

// Download OpenAPI spec for Postman
app.get('/api-docs/download', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=openapi.json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.send(specs);
});

app.use(
    '/api/v1/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(specs, swaggerUiOptions)
);
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Serve static files (including swagger-download-btn.js)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health check endpoint
app.get('/healthz', (req, res) => {
    res.json({
        message: 'Server is running!',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
    });
});

app.get('/readyz', async (req, res) => {
    try {
        const pong = await redis.ping();
        if (pong !== 'PONG') throw new Error('Redis not ready');
        await prisma.$queryRaw`SELECT 1`; // Check database connectivity
        await minioClient.listBuckets(); // Check MinIO connectivity
        res.status(200).json({
            status: 'ready',
            message: 'Redis and database are ready',
        });
    } catch (err: unknown) {
        res.status(503).json({
            status: 'not_ready',
            error: (err as Error).message,
        });
    }
});

app.use(timezoneMiddleware);

router(app);

// Only redirect the site root to Swagger UI. Using app.use('/') matched every
// request and caused unmatched API calls to be redirected to the Swagger HTML.
app.get('/', (req, res) => {
    res.redirect('/api/v1/api-docs');
});

// Middleware 404
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Route ${req.method} ${req.originalUrl} not found`,
        statusCode: 404,
    });
});

// Error handler middleware
app.use(errorHandler);

export default app;

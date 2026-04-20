import dotenv from 'dotenv';

// Load environment variables first
if (process.env.NODE_ENV !== 'production') {
    dotenv.config({
        path: `.env.${process.env.NODE_ENV || 'development'}`,
    });
}

import { Worker } from 'bullmq';
import redis from '../config/redis';
import mailService from '@src/services/mail.service';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

type PaymentSuccessEmailJob = {
    to: string;
    customerName: string;
    orderCode: string;
    orderId: string;
    packageName: string;
    amountPaid: number;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const renderTemplate = (
    template: string,
    variables: Record<string, string>
) => {
    let rendered = template;
    Object.entries(variables).forEach(([key, value]) => {
        rendered = rendered.replace(new RegExp(`{{${key}}}`, 'g'), value);
    });

    return rendered;
};

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
    }).format(amount);
};

const worker = new Worker(
    'email-queue',
    async (job) => {
        if (job.name !== 'payment-success-email') {
            console.log(`Skip unsupported job: ${job.name}`);
            return;
        }

        const payload = job.data as PaymentSuccessEmailJob;
        const amountText = formatCurrency(payload.amountPaid);
        const templatePath = path.join(
            __dirname,
            '../templates/payment-success-email.html'
        );
        const rawTemplate = await readFile(templatePath, 'utf-8');
        const htmlTemplate = renderTemplate(rawTemplate, {
            CUSTOMER_NAME: payload.customerName,
            ORDER_CODE: payload.orderCode,
            ORDER_ID: payload.orderId,
            PACKAGE_NAME: payload.packageName,
            AMOUNT_PAID: amountText,
        });

        await mailService.getResendClient().emails.send({
            from: mailService.getFromEmail(),
            to: payload.to,
            subject: `GoodLearn - Xac nhan thanh toan don ${payload.orderCode}`,
            html: htmlTemplate,
        });

        console.log(`Payment confirmation email sent to ${payload.to}`);
    },
    {
        connection: redis,
        concurrency: 5,
    }
);

worker.on('completed', (job) => {
    console.log(`Job ${job.id} done`);
});

worker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} failed`, err);
});

worker.on('error', (err) => {
    console.error('Worker error:', err);
});

// graceful shutdown
async function shutdown() {
    console.log('Worker shutting down...');
    await worker.close();
    await redis.quit();
    process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

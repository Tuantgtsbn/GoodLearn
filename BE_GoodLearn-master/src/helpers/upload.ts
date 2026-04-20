import { Readable } from 'stream';
import { minioClient } from '@src/config/minioClient';

const bucket = process.env.BUCKET_NAME as string;

export async function initBucket() {
    const exists = await minioClient.bucketExists(bucket);
    if (!exists) {
        await minioClient.makeBucket(bucket, 'us-east-1');
        console.log('Bucket created');
    }

    // Set bucket policy để cho phép public access các file trong articles/ và avatars/
    try {
        const policy = {
            Version: '2012-10-17',
            Statement: [
                {
                    Sid: 'PublicReadArticles',
                    Effect: 'Allow',
                    Principal: '*',
                    Action: ['s3:GetObject'],
                    Resource: [`arn:aws:s3:::${bucket}/articles/*`],
                },
                {
                    Sid: 'PublicReadAvatars',
                    Effect: 'Allow',
                    Principal: '*',
                    Action: ['s3:GetObject'],
                    Resource: [`arn:aws:s3:::${bucket}/avatars/*`],
                },
                {
                    Sid: 'PublicReadSongs',
                    Effect: 'Allow',
                    Principal: '*',
                    Action: ['s3:GetObject'],
                    Resource: [`arn:aws:s3:::${bucket}/songs/*`],
                },
                {
                    Sid: 'PublicReadVideos',
                    Effect: 'Allow',
                    Principal: '*',
                    Action: ['s3:GetObject'],
                    Resource: [`arn:aws:s3:::${bucket}/videos/*`],
                },
            ],
        };

        await minioClient.setBucketPolicy(bucket, JSON.stringify(policy));
        console.log('Bucket policy set successfully');
    } catch (error) {
        console.error('Failed to set bucket policy:', error);
    }
}
export async function uploadFile(filePath: string, fileName: string) {
    await minioClient.fPutObject('uploads', fileName, filePath, {
        'Content-Type': 'application/octet-stream',
    });
}

export async function uploadBuffer(
    buffer: Buffer,
    fileName: string,
    mimeType: string,
    isPublic: boolean = true
) {
    const stream = Readable.from(buffer);
    await minioClient.putObject(bucket, fileName, stream, buffer.length, {
        'Content-Type': mimeType,
        'x-amz-acl': isPublic ? 'public-read' : 'private',
    });
}

export async function getFileUrl(fileName: string): Promise<string> {
    return await minioClient.presignedGetObject(
        bucket,
        fileName,
        60 * 60 // 1h
    );
}

export async function deleteFile(fileName) {
    await minioClient.removeObject(bucket, fileName);
}

/**
 * Set public access policy for a file
 */
export async function setPublicAccess(fileName: string): Promise<void> {
    try {
        await minioClient.setObjectTagging(bucket, fileName, {
            visibility: 'public',
        });
    } catch (error) {
        console.error('Failed to set public access:', error);
    }
}

/**
 * Lấy URL truy cập public cho một file trong bucket dựa trên config hiện tại
 */
export function getPublicUrl(storageKey: string): string {
    if (!storageKey) return '';
    if (storageKey.startsWith('http://') || storageKey.startsWith('https://'))
        return storageKey;
    const protocol = process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http';
    const host = process.env.MINIO_ENDPOINT || 'localhost';
    const port = process.env.MINIO_PORT ? `:${process.env.MINIO_PORT}` : '';
    return `${protocol}://${host}${port}/${bucket}/${storageKey}`;
}

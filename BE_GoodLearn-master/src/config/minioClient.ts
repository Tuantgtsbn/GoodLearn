import * as Minio from 'minio';
import { pathToFileURL } from 'url';

if (process.env.NODE_ENV !== 'production') {
    const { config } = await import('dotenv');
    config({
        path: `.env.${process.env.NODE_ENV || 'development'}`,
    });
}

const minioEndpoint = process.env.MINIO_ENDPOINT || 'localhost';
const minioPort = Number(process.env.MINIO_PORT || 9000);
const minioUseSSL = process.env.MINIO_USE_SSL === 'true';
const minioAccessKey = process.env.MINIO_ROOT_USER || 'admin';
const minioSecretKey = process.env.MINIO_ROOT_PASSWORD || '12345678';

export const minioClient = new Minio.Client({
    endPoint: minioEndpoint,
    port: minioPort,
    useSSL: minioUseSSL,
    accessKey: minioAccessKey,
    secretKey: minioSecretKey,
});

// export const configMinioClient = async () => {
//     const bucketName = process.env.BUCKET_NAME!;
//     const config = {
//         Version: '2012-10-17',
//         Statement: [
//             {
//                 Effect: 'Allow',
//                 Principal: '*',
//                 Action: ['s3:GetObject'],
//                 Resource: [
//                     `arn:aws:s3:::${bucketName}/articles/*`,
//                     `arn:aws:s3:::${bucketName}/avatars/*`,
//                     `arn:aws:s3:::${bucketName}/videos/*`,
//                 ],
//             },
//         ],
//     };
//     await minioClient.setBucketPolicy(bucketName, JSON.stringify(config));
//     console.log(`Bucket policy for ${bucketName} has been set.`);
// };

// if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
//     configMinioClient().catch((error) => {
//         console.error('Failed to set MinIO bucket policy:', error);
//         process.exit(1);
//     });
// }

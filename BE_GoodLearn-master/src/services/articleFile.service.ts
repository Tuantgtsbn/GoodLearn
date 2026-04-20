import prisma from '@src/config/prisma';
import { uploadBuffer } from '@src/helpers/upload';
import { MediaType } from '@prisma/client';

export interface ArticleFileUpload {
    file: Express.Multer.File;
    usageType: 'thumbnail' | 'content';
}

export const uploadArticleFile = async (
    articleId: string,
    file: Express.Multer.File,
    usageType: 'thumbnail' | 'content'
) => {
    const fileExtension =
        file.originalname.split('.').pop()?.toLowerCase() || '';
    const storedFileName = `article-${articleId}-${Date.now()}-${file.originalname}`;
    const storageKey = `articles/${articleId}/${storedFileName}`;

    // Upload to MinIO
    await uploadBuffer(file.buffer, storageKey, file.mimetype);

    // Create File record
    const newFile = await prisma.file.create({
        data: {
            bucketName: process.env.BUCKET_NAME || 'goodlearn',
            storageKey,
            originalFileName: file.originalname,
            storedFileName,
            fileExtension,
            fileType: usageType === 'thumbnail' ? 'image' : 'image',
            mimeType: file.mimetype,
            sizeBytes: file.size,
            storageUrl: storageKey,
            visibility: 'public',
            status: 'completed',
        },
    });

    // Create ArticleFile link
    const articleFile = await prisma.articleFile.create({
        data: {
            articleId,
            fileId: newFile.id,
            usageType,
            mediaType: MediaType.IMAGE,
        },
        include: {
            file: true,
        },
    });

    return articleFile;
};

export const uploadArticleFiles = async (
    articleId: string,
    files: ArticleFileUpload[]
) => {
    const results = await Promise.all(
        files.map(({ file, usageType }) =>
            uploadArticleFile(articleId, file, usageType)
        )
    );

    return results;
};

export const deleteArticleFile = async (articleFileId: string) => {
    const articleFile = await prisma.articleFile.findUnique({
        where: { id: articleFileId },
        include: { file: true },
    });

    if (!articleFile) {
        throw new Error('ArticleFile not found');
    }

    // TODO: Delete from MinIO if needed
    // await deleteFile(articleFile.file.storageKey);

    await prisma.articleFile.delete({
        where: { id: articleFileId },
    });
};

export const getArticleFiles = async (
    articleId: string,
    usageType?: 'thumbnail' | 'content'
) => {
    return prisma.articleFile.findMany({
        where: {
            articleId,
            ...(usageType && { usageType }),
        },
        include: {
            file: true,
        },
    });
};

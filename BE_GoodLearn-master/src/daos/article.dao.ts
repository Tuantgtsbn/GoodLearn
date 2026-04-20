import prisma from '@src/config/prisma';
import { ArticleStatus } from '@prisma/client';
import { createQueryBuilder } from '@src/helpers/queryBuilder';
import { PaginationQuery } from '@src/types/common/api.types';
import {
    GetArticlesDataDto,
    GetFeaturedArticlesDataDto,
    GetRelatedArticlesDataDto,
} from '@src/dtos/article.dto';

// Helper để xây dựng full URL cho article files
const MINIO_BASE_URL = `${process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http'}://${process.env.MINIO_ENDPOINT || 'localhost'}:${process.env.MINIO_PORT || 9000}`;
const BUCKET_NAME = process.env.BUCKET_NAME || 'pjgoodlearn';

const buildFileFullUrl = (file: any) => {
    if (file.visibility === 'public') {
        return `${MINIO_BASE_URL}/${BUCKET_NAME}/${file.storageUrl}`;
    }
    return file.signedUrl || null;
};

// Helper để xây dựng full URL cho avatar
const buildAvatarFullUrl = (author: any) => {
    if (author && author.avatarUrl && !author.avatarUrl.startsWith('http')) {
        // avatarUrl là relative path, cần thêm base URL
        return `${MINIO_BASE_URL}/${BUCKET_NAME}/${author.avatarUrl}`;
    }
    return author.avatarUrl || null;
};

// Common select for article with tags
const articleWithTagsSelect = {
    id: true,
    title: true,
    slug: true,
    summary: true,
    viewCount: true,
    publishedAt: true,
    createdAt: true,
    updatedAt: true,
    status: true,
    featured: true,
    author: {
        select: {
            id: true,
            fullName: true,
            avatarUrl: true,
        },
    },
    category: {
        select: {
            id: true,
            name: true,
            slug: true,
        },
    },
    articleTags: {
        include: {
            tag: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                },
            },
        },
    },
    articleFiles: {
        include: {
            file: {
                select: {
                    id: true,
                    originalFileName: true,
                    storedFileName: true,
                    fileType: true,
                    mimeType: true,
                    sizeBytes: true,
                    storageUrl: true,
                    cdnUrl: true,
                    signedUrl: true,
                    visibility: true,
                    status: true,
                },
            },
        },
    },
};

// Helper để thêm fullUrl vào articleFiles và author avatar
const addFullUrlToArticleFiles = (article: any) => {
    if (article && article.articleFiles) {
        article.articleFiles = article.articleFiles.map((af: any) => ({
            ...af,
            file: {
                ...af.file,
                fullUrl: buildFileFullUrl(af.file),
            },
        }));
    }

    // Thêm fullUrl cho avatar của author
    if (article && article.author) {
        const avatarFullUrl = buildAvatarFullUrl(article.author);
        if (avatarFullUrl) {
            article.author.avatarFullUrl = avatarFullUrl;
        }
    }

    return article;
};

export const findArticleById = async (id: string) => {
    const article = await prisma.article.findFirst({
        where: { id },
        include: {
            author: {
                select: {
                    id: true,
                    username: true,
                    email: true,
                    fullName: true,
                    avatarUrl: true,
                    role: true,
                },
            },
            category: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    description: true,
                    parent: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                        },
                    },
                },
            },
            articleTags: {
                include: {
                    tag: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                        },
                    },
                },
            },
            articleFiles: {
                include: {
                    file: {
                        select: {
                            id: true,
                            originalFileName: true,
                            storedFileName: true,
                            fileType: true,
                            mimeType: true,
                            sizeBytes: true,
                            storageUrl: true,
                            cdnUrl: true,
                            signedUrl: true,
                            visibility: true,
                            status: true,
                        },
                    },
                },
            },
        },
    });

    return addFullUrlToArticleFiles(article);
};

export const findArticleBySlug = async (slug: string) => {
    const article = await prisma.article.findFirst({
        where: { slug },
        include: {
            author: {
                select: {
                    id: true,
                    username: true,
                    email: true,
                    fullName: true,
                    avatarUrl: true,
                    role: true,
                },
            },
            category: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    description: true,
                    parent: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                        },
                    },
                },
            },
            articleTags: {
                include: {
                    tag: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                        },
                    },
                },
            },
            articleFiles: {
                include: {
                    file: {
                        select: {
                            id: true,
                            originalFileName: true,
                            storedFileName: true,
                            fileType: true,
                            mimeType: true,
                            sizeBytes: true,
                            storageUrl: true,
                            cdnUrl: true,
                            signedUrl: true,
                            visibility: true,
                            status: true,
                        },
                    },
                },
            },
        },
    });

    return addFullUrlToArticleFiles(article);
};

export const incrementViewCount = async (id: string) => {
    return prisma.article.update({
        where: { id },
        data: {
            viewCount: {
                increment: 1,
            },
        },
    });
};

// Lấy các bài viết nổi bật
export const findFeaturedArticles = async (
    options: GetFeaturedArticlesDataDto
) => {
    const queryBuilder = createQueryBuilder('article');

    const pagination: PaginationQuery = {
        page: options.page || '1',
        limit: options.limit || '10',
        sortBy: options.sortBy || 'viewCount',
        sortOrder: options.sortOrder || 'desc',
        search: options.search || '',
    };

    const result = await queryBuilder.findManyWithPagination(
        {
            where: {
                status: ArticleStatus.published,
                ...(options.categoryId && { categoryId: options.categoryId }),
                ...(options.slug && { category: { slug: options.slug } }),
                viewCount: {
                    gte: options.minViews || 1,
                },
                ...(options.featured === undefined
                    ? { featured: true }
                    : { featured: options.featured }),
                ...(options.search && {
                    OR: [
                        {
                            title: {
                                contains: options.search,
                                mode: 'insensitive',
                            },
                        },
                        {
                            content: {
                                contains: options.search,
                                mode: 'insensitive',
                            },
                        },
                    ],
                }),
            },
            select: articleWithTagsSelect,
        },
        pagination
    );

    // Add fullUrl to articleFiles for each article
    result.data.forEach((article: any) => addFullUrlToArticleFiles(article));

    return result;
};

// Lấy bài viết mới nhất của tất cả các chuyên mục
export const findLatestArticlesByAllCategory = async (options: {
    page: string;
    limit: string;
    sortBy: 'name' | 'createdAt' | 'updatedAt';
    sortOrder: 'asc' | 'desc';
    search?: string | undefined;
}) => {
    const queryBuilder = createQueryBuilder('category');

    const pagination: PaginationQuery = {
        page: options.page || '1',
        limit: options.limit || '10',
        sortBy: options.sortBy || 'createdAt',
        sortOrder: options.sortOrder || 'desc',
        search: options.search || '',
    };

    // Lấy danh sách chuyên mục có bài viết
    const categoriesResult = await queryBuilder.findManyWithPagination(
        {
            where: {
                articles: {
                    some: {
                        status: ArticleStatus.published,
                    },
                },
                ...(options.search && {
                    OR: [
                        {
                            name: {
                                contains: options.search,
                                mode: 'insensitive',
                            },
                            description: {
                                contains: options.search,
                                mode: 'insensitive',
                            },
                        },
                    ],
                }),
            },
            select: {
                id: true,
                name: true,
                slug: true,
                description: true,
                _count: {
                    select: {
                        articles: {
                            where: {
                                status: ArticleStatus.published,
                            },
                        },
                    },
                },
            },
        },
        pagination
    );

    // Lấy bài viết mới nhất của từng chuyên mục
    const categoriesWithLatestArticles = await Promise.all(
        categoriesResult.data.map(async (category) => {
            const latestArticle = await prisma.article.findFirst({
                where: {
                    categoryId: category.id,
                    status: ArticleStatus.published,
                },
                orderBy: {
                    createdAt: 'desc',
                },
                select: articleWithTagsSelect,
            });
            return {
                ...category,
                latestArticle: addFullUrlToArticleFiles(latestArticle),
            };
        })
    );
    return {
        data: categoriesWithLatestArticles,
        metadata: categoriesResult.metadata,
    };
};

// Lấy tất cả các bài viết của một chuyên mục cụ thể
export const findArticlesByCategory = async (
    categoryId: string,
    options: {
        page?: string;
        limit?: string;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
        search?: string | undefined;
    }
) => {
    const queryBuilder = createQueryBuilder('article');

    const pagination: PaginationQuery = {
        page: options.page || '1',
        limit: options.limit || '10',
        sortBy: options.sortBy || 'createdAt',
        sortOrder: options.sortOrder || 'desc',
        search: options.search || '',
    };

    const result = await queryBuilder.findManyWithPagination(
        {
            where: {
                categoryId: categoryId,
                status: ArticleStatus.published,
                ...(options.search && {
                    OR: [
                        {
                            title: {
                                contains: options.search,
                                mode: 'insensitive',
                            },
                            summary: {
                                contains: options.search,
                                mode: 'insensitive',
                            },
                        },
                    ],
                }),
            },
            select: articleWithTagsSelect,
        },
        pagination
    );

    // Add fullUrl to articleFiles for each article
    result.data.forEach((article: any) => addFullUrlToArticleFiles(article));

    return result;
};

// Lấy bài viết xem nhiều nhất của tất cả các chuyên mục
export const findMostViewedArticlesByAllCategory = async (options: {
    page: string;
    limit: string;
    sortBy: 'name' | 'createdAt' | 'updatedAt';
    sortOrder: 'asc' | 'desc';
    minViews: number;
    search?: string | undefined;
}) => {
    const queryBuilder = createQueryBuilder('category');

    const pagination: PaginationQuery = {
        page: options.page || '1',
        limit: options.limit || '10',
        sortBy: options.sortBy || 'name',
        sortOrder: options.sortOrder || 'asc',
        search: options.search || '',
    };

    // Lấy danh sách chuyên mục có bài viết thỏa minViews
    const categoriesResult = await queryBuilder.findManyWithPagination(
        {
            where: {
                articles: {
                    some: {
                        status: ArticleStatus.published,
                        ...(options.minViews !== undefined
                            ? { viewCount: { gte: options.minViews } }
                            : {}),
                    },
                },
                ...(options.search && {
                    OR: [
                        {
                            name: {
                                contains: options.search,
                                mode: 'insensitive',
                            },
                        },
                        {
                            description: {
                                contains: options.search,
                                mode: 'insensitive',
                            },
                        },
                    ],
                }),
            },
            select: {
                id: true,
                name: true,
                slug: true,
                description: true,
                _count: {
                    select: {
                        articles: {
                            where: {
                                status: ArticleStatus.published,
                                ...(options.minViews !== undefined
                                    ? { viewCount: { gte: options.minViews } }
                                    : {}),
                            },
                        },
                    },
                },
            },
        },
        pagination
    );

    // Lấy bài viết có viewCount cao nhất của từng chuyên mục
    const categoriesWithTopArticles = await Promise.all(
        categoriesResult.data.map(async (category) => {
            const topArticle = await prisma.article.findFirst({
                where: {
                    categoryId: category.id,
                    status: ArticleStatus.published,
                    ...(options.minViews !== undefined
                        ? { viewCount: { gte: options.minViews } }
                        : {}),
                },
                orderBy: {
                    viewCount: 'desc',
                },
                select: articleWithTagsSelect,
            });

            return {
                ...category,
                mostViewedArticle: addFullUrlToArticleFiles(topArticle),
            };
        })
    );

    return {
        data: categoriesWithTopArticles,
        metadata: categoriesResult.metadata,
    };
};

export const findRelatedArticles = async (
    options: GetRelatedArticlesDataDto
) => {
    const queryBuilder = createQueryBuilder('article');
    const pagination: PaginationQuery = {
        page: String(options.page || 1),
        limit: String(options.limit || 10),
        sortBy: options.sortBy || 'createdAt',
        sortOrder: options.sortOrder || 'desc',
    };

    const article = await prisma.article.findUnique({
        where: {
            id: options.articleId,
        },
        select: {
            categoryId: true,
        },
    });

    if (!article) {
        return {
            data: [],
            metadata: {
                page: 1,
                limit: 10,
                totalItems: 0,
                totalPages: 0,
                hasNext: false,
                hasPrev: false,
            },
        };
    }

    const result = await queryBuilder.findManyWithPagination(
        {
            where: {
                categoryId: article.categoryId,
                status: ArticleStatus.published,
                id: {
                    not: options.articleId,
                },
            },
            select: articleWithTagsSelect,
        },
        pagination
    );

    // Add fullUrl to articleFiles for each article
    result.data.forEach((article: any) => addFullUrlToArticleFiles(article));

    return result;
};

export const findArticles = async (options: GetArticlesDataDto) => {
    const pagination: PaginationQuery = {
        page: String(options.page || 1),
        limit: options.limit ? String(options.limit) : undefined,
        sortBy: options.sortBy || 'createdAt',
        sortOrder: options.sortOrder || 'desc',
    };
    const queryBuilder = createQueryBuilder('article');
    const result = await queryBuilder.findManyWithPagination(
        {
            where: {
                ...(options.categoryId
                    ? { categoryId: options.categoryId }
                    : {}),
                ...(options.authorId ? { authorId: options.authorId } : {}),
                ...(options.assigneeId
                    ? { assigneeId: options.assigneeId }
                    : {}),
                ...(options.status ? { status: options.status } : {}),
                ...(options.search && {
                    OR: [
                        {
                            title: {
                                contains: options.search,
                                mode: 'insensitive',
                            },
                        },
                        {
                            summary: {
                                contains: options.search,
                                mode: 'insensitive',
                            },
                        },
                    ],
                }),
            },
            select: {
                ...articleWithTagsSelect,
                reasonReject: true,
            },
        },
        pagination
    );

    // Add fullUrl to articleFiles for each article
    result.data.forEach((article: any) => addFullUrlToArticleFiles(article));

    return result;
};

// Tìm bài viết theo ID (cho chỉnh sửa - không phân biệt status)
export const findArticleByIdForEdit = async (id: string) => {
    const article = prisma.article.findUnique({
        where: { id },
        include: {
            author: {
                select: {
                    id: true,
                    username: true,
                    email: true,
                    fullName: true,
                    avatarUrl: true,
                    role: true,
                },
            },
            category: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    description: true,
                },
            },
            articleTags: {
                include: {
                    tag: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                        },
                    },
                },
            },
            articleFiles: {
                include: {
                    file: {
                        select: {
                            id: true,
                            originalFileName: true,
                            storedFileName: true,
                            fileType: true,
                            mimeType: true,
                            sizeBytes: true,
                            storageUrl: true,
                            cdnUrl: true,
                            signedUrl: true,
                            visibility: true,
                            status: true,
                        },
                    },
                },
            },
        },
    });

    return addFullUrlToArticleFiles(await article);
};

// Tạo bài viết mới
export const createArticle = async (data: {
    title: string;
    content: string;
    summary?: string;
    slug: string;
    authorId: string;
    categoryId: string;
    status?: ArticleStatus;
    featured?: boolean;
    extras?: any;
    toc?: any;
    tagIds?: string[];
}) => {
    const { tagIds, ...articleData } = data;

    const article = await prisma.article.create({
        data: {
            ...articleData,
            publishedAt:
                data.status === ArticleStatus.published ? new Date() : null,
            ...(tagIds && tagIds.length > 0
                ? {
                      articleTags: {
                          create: tagIds.map((tagId) => ({
                              tag: {
                                  connect: { id: tagId },
                              },
                          })),
                      },
                  }
                : {}),
        },
        include: {
            author: {
                select: {
                    id: true,
                    username: true,
                    email: true,
                    fullName: true,
                    avatarUrl: true,
                },
            },
            category: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                },
            },
            articleTags: {
                include: {
                    tag: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                        },
                    },
                },
            },
            articleFiles: {
                include: {
                    file: {
                        select: {
                            id: true,
                            originalFileName: true,
                            storedFileName: true,
                            fileType: true,
                            mimeType: true,
                            sizeBytes: true,
                            storageUrl: true,
                            cdnUrl: true,
                            signedUrl: true,
                            visibility: true,
                            status: true,
                        },
                    },
                },
            },
        },
    });

    return addFullUrlToArticleFiles(article);
};

// Cập nhật bài viết
export const updateArticle = async (
    id: string,
    data: {
        title?: string;
        content?: string;
        summary?: string;
        slug?: string;
        categoryId?: string;
        status?: ArticleStatus;
        featured?: boolean;
        extras?: any;
        toc?: any;
        reasonReject?: string;
        assigneeId?: string;
        tagIds?: string[];
    }
) => {
    const { tagIds, ...articleData } = data;

    // Nếu status thay đổi thành published, cập nhật publishedAt
    const updateData: any = { ...articleData };
    if (data.status === ArticleStatus.published) {
        updateData.publishedAt = new Date();
    }

    // Xử lý tags thông minh: sync chỉ những tags thay đổi
    let tagsUpdate = {};
    if (tagIds !== undefined) {
        // Validation: Kiểm tra tất cả tagIds có tồn tại
        if (tagIds.length > 0) {
            const existingTags = await prisma.tag.findMany({
                where: {
                    id: {
                        in: tagIds,
                    },
                },
                select: { id: true },
            });

            if (existingTags.length !== tagIds.length) {
                throw new Error('One or more tag IDs do not exist');
            }
        }

        // Lấy current tags của article để so sánh
        const currentArticleTags = await prisma.articleTag.findMany({
            where: { articleId: id },
            select: { tagId: true },
        });
        const currentTagIds = currentArticleTags.map((t) => t.tagId);

        // Tính toán sự khác biệt
        const tagsToRemove = currentTagIds.filter(
            (tagId) => !tagIds.includes(tagId)
        );
        const tagsToAdd = tagIds.filter(
            (tagId) => !currentTagIds.includes(tagId)
        );

        // Chỉ update nếu có sự thay đổi
        if (tagsToRemove.length > 0 || tagsToAdd.length > 0) {
            tagsUpdate = {
                articleTags: {
                    // Xóa các tags không còn trong danh sách mới
                    ...(tagsToRemove.length > 0 && {
                        deleteMany: tagsToRemove.map((tagId) => ({
                            tagId: { equals: tagId },
                        })),
                    }),
                    // Thêm các tags mới
                    ...(tagsToAdd.length > 0 && {
                        create: tagsToAdd.map((tagId) => ({
                            tag: {
                                connect: { id: tagId },
                            },
                        })),
                    }),
                },
            };
        }
    }

    const article = await prisma.article.update({
        where: { id },
        data: {
            ...updateData,
            ...tagsUpdate,
        },
        include: {
            author: {
                select: {
                    id: true,
                    username: true,
                    email: true,
                    fullName: true,
                    avatarUrl: true,
                },
            },
            category: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                },
            },
            articleTags: {
                include: {
                    tag: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                        },
                    },
                },
            },
            articleFiles: {
                include: {
                    file: {
                        select: {
                            id: true,
                            originalFileName: true,
                            storedFileName: true,
                            fileType: true,
                            mimeType: true,
                            sizeBytes: true,
                            storageUrl: true,
                            cdnUrl: true,
                            signedUrl: true,
                            visibility: true,
                            status: true,
                        },
                    },
                },
            },
        },
    });

    return addFullUrlToArticleFiles(article);
};

// Xóa bài viết
export const deleteArticle = async (id: string) => {
    return prisma.article.delete({
        where: { id },
    });
};

// Kiểm tra slug đã tồn tại chưa
export const checkSlugExists = async (slug: string, excludeId?: string) => {
    return prisma.article.findFirst({
        where: {
            slug,
            ...(excludeId && { id: { not: excludeId } }),
        },
        select: { id: true },
    });
};

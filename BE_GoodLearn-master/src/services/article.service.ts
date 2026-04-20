import { CustomError, ErrorType } from '@src/core/Error';
import {
    findArticleById,
    findArticleBySlug,
    findFeaturedArticles,
    incrementViewCount,
    findArticlesByCategory,
    findLatestArticlesByAllCategory,
    findMostViewedArticlesByAllCategory,
    findRelatedArticles,
    findArticles,
    createArticle,
    updateArticle,
    deleteArticle,
    findArticleByIdForEdit,
    checkSlugExists,
} from '@src/daos/article.dao';
import {
    GetArticlesDataDto,
    GetFeaturedArticlesDataDto,
    GetRelatedArticlesDataDto,
    CreateArticleDataDto,
    UpdateArticleDataDto,
} from '@src/dtos/article.dto';
import slugify from 'slugify';
import { findCategoryById } from '@src/daos/category.dao';
import { findUserById } from '@src/daos/auth.dao';
import { Role } from '@prisma/client';
import { uploadArticleFiles } from './articleFile.service';

const getArticleById = async (id: string) => {
    const article = await findArticleById(id);

    if (!article) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Article not found! (id)');
    }

    // Tăng view count khi xem bài viết
    await incrementViewCount(article.id);

    return article;
};

const getArticleBySlug = async (slug: string) => {
    const article = await findArticleBySlug(slug);

    if (!article) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Article not found! (slug)');
    }

    // Tăng view count khi xem bài viết
    await incrementViewCount(article.id);

    return article;
};

const getFeaturedArticles = async (query: GetFeaturedArticlesDataDto) => {
    const result = await findFeaturedArticles(query);
    if (!result.data || result.data.length === 0) {
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'No featured articles found'
        );
    }

    return result;
};

// Lấy bài viết mới nhất của tất cả chuyên mục
const getLatestArticlesByAllCategories = async (query: {
    page: string;
    limit: string;
    sortBy: 'name' | 'createdAt' | 'updatedAt';
    sortOrder: 'asc' | 'desc';
    search?: string | undefined;
}) => {
    const result = await findLatestArticlesByAllCategory(query);
    if (!result.data || result.data.length === 0) {
        throw new CustomError(ErrorType.NOT_FOUND, 'No latest articles found');
    }
    return result;
};

// Lấy tất cả bài viết theo chuyên mục
const getArticlesByCategory = async (
    categoryId: string,
    query: {
        page?: string;
        limit?: string;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
        search?: string | undefined;
    }
) => {
    const result = await findArticlesByCategory(categoryId, query);
    if (!result.data || result.data.length === 0) {
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'No articles found for this category'
        );
    }
    return result;
};

// Lấy bài viết xem nhiều nhất của tất cả các chuyên mục
const getMostViewedArticlesByAllCategories = async (query: {
    page: string;
    limit: string;
    sortBy: 'name' | 'createdAt' | 'updatedAt';
    sortOrder: 'asc' | 'desc';
    minViews: number;
    search?: string | undefined;
}) => {
    const result = await findMostViewedArticlesByAllCategory(query);
    if (!result.data || result.data.length === 0) {
        throw new CustomError(
            ErrorType.NOT_FOUND,
            'No most viewed articles found'
        );
    }
    return result;
};

// Lấy các bài viết liên quan tới 1 bài viết
const getRelatedArticles = async (query: GetRelatedArticlesDataDto) => {
    const result = await findRelatedArticles(query);
    return result;
};

// Lấy danh sách bài viết
const getArticles = async (query: GetArticlesDataDto) => {
    const result = await findArticles(query);
    return result;
};

// Tạo slug từ title
const generateUniqueSlug = async (
    title: string,
    excludeId?: string
): Promise<string> => {
    const baseSlug = slugify(title, {
        lower: true,
        strict: true,
        locale: 'vi',
    });

    let slug = baseSlug;
    let count = 1;

    while (await checkSlugExists(slug, excludeId)) {
        slug = `${baseSlug}-${count}`;
        count++;
    }

    return slug;
};

// Tạo bài viết mới
const createNewArticle = async (
    data: CreateArticleDataDto,
    authorId: string,
    files?: { [fieldname: string]: Express.Multer.File[] }
) => {
    const user = await findUserById(authorId);
    if (!user) {
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            'Something errors occurred'
        );
    }
    if (user.role !== Role.ADMIN) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'You do not have permission to create articles'
        );
    }
    if (data.status === 'published' && user.role !== Role.ADMIN) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'You do not have permission to publish articles'
        );
    }
    // Kiểm tra category tồn tại
    const category = await findCategoryById(data.categoryId);
    if (!category) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Category not found');
    }

    // Tạo slug từ title hoặc slug được cung cấp
    const slug = await generateUniqueSlug(data.slug || data.title);

    // Chuẩn bị dữ liệu để tạo bài viết
    const articleData: any = {
        title: data.title,
        content: data.content,
        slug,
        authorId,
        categoryId: data.categoryId,
        tagIds: data.tagIds,
    };

    // Thêm các trường optional nếu có
    if (data.summary) articleData.summary = data.summary;
    if (data.status) articleData.status = data.status;
    if (data.featured !== undefined) articleData.featured = data.featured;
    if (data.extras) articleData.extras = data.extras;
    if (data.toc) articleData.toc = data.toc;

    // Tạo bài viết
    const article = await createArticle(articleData);

    // Upload files nếu có
    if (files) {
        const fileUploads: Array<{
            file: Express.Multer.File;
            usageType: 'thumbnail' | 'content';
        }> = [];

        // Handle thumbnail
        if (files.thumbnail && files.thumbnail.length > 0) {
            const thumbnailFile = files.thumbnail[0];
            if (thumbnailFile) {
                fileUploads.push({
                    file: thumbnailFile,
                    usageType: 'thumbnail',
                });
            }
        }

        // Handle images
        if (files.images && files.images.length > 0) {
            files.images.forEach((file) => {
                fileUploads.push({
                    file,
                    usageType: 'content',
                });
            });
        }

        // Upload all files to MinIO
        if (fileUploads.length > 0) {
            await uploadArticleFiles(article.id, fileUploads);
        }
    }

    // Lấy article với đầy đủ data (bao gồm files)
    const articleWithFiles = await findArticleById(article.id);

    return articleWithFiles;
};

// Cập nhật bài viết
const updateExistingArticle = async (
    id: string,
    data: UpdateArticleDataDto,
    userId: string,
    userRole: string,
    files?: { [fieldname: string]: Express.Multer.File[] }
) => {
    const user = await findUserById(userId);
    if (!user) {
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            'Something errors occurred'
        );
    }
    if (!['admin'].includes(user.role)) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'You do not have permission to update articles'
        );
    }
    if (data.status === 'published' && user.role !== Role.ADMIN) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'You do not have permission to publish articles'
        );
    }
    // Kiểm tra bài viết tồn tại
    const existingArticle = await findArticleByIdForEdit(id);
    if (!existingArticle) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Article not found');
    }

    // Kiểm tra quyền: chỉ admin hoặc tác giả mới được sửa
    if (userRole !== 'admin' && existingArticle.authorId !== userId) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'You do not have permission to edit this article'
        );
    }

    // Nếu có category mới, kiểm tra tồn tại
    if (data.categoryId && data.categoryId !== existingArticle.categoryId) {
        const category = await findCategoryById(data.categoryId);
        if (!category) {
            throw new CustomError(ErrorType.NOT_FOUND, 'Category not found');
        }
    }

    // Chuẩn bị dữ liệu update
    const updateData: any = {};
    if (data.content !== undefined) updateData.content = data.content;
    if (data.summary !== undefined) updateData.summary = data.summary;
    if (data.categoryId !== undefined) updateData.categoryId = data.categoryId;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.featured !== undefined) updateData.featured = data.featured;
    if (data.extras !== undefined) updateData.extras = data.extras;
    if (data.toc !== undefined) updateData.toc = data.toc;
    if (data.tagIds !== undefined) updateData.tagIds = data.tagIds;

    if (data.title !== undefined) {
        updateData.title = data.title;
        updateData.slug = await generateUniqueSlug(data.title, id);
    } else if (data.slug && data.slug !== existingArticle.slug) {
        updateData.slug = await generateUniqueSlug(data.slug, id);
    }

    // Cập nhật bài viết
    const updatedArticle = await updateArticle(id, updateData);

    // Upload files mới nếu có
    if (files) {
        const fileUploads: Array<{
            file: Express.Multer.File;
            usageType: 'thumbnail' | 'content';
        }> = [];

        // Handle new thumbnail
        if (files.thumbnail && files.thumbnail.length > 0) {
            // TODO: Delete old thumbnail if needed
            const thumbnailFile = files.thumbnail[0];
            if (thumbnailFile) {
                fileUploads.push({
                    file: thumbnailFile,
                    usageType: 'thumbnail',
                });
            }
        }

        // Handle new images
        if (files.images && files.images.length > 0) {
            files.images.forEach((file) => {
                fileUploads.push({
                    file,
                    usageType: 'content',
                });
            });
        }

        // Upload all files to MinIO
        if (fileUploads.length > 0) {
            await uploadArticleFiles(id, fileUploads);
        }
    }

    // Lấy article với đầy đủ data (bao gồm files mới)
    const articleWithFiles = await findArticleById(id);

    return articleWithFiles;
};

// Xóa bài viết
const deleteExistingArticle = async (
    id: string,
    userId: string,
    userRole: string
) => {
    // Kiểm tra bài viết tồn tại
    const existingArticle = await findArticleByIdForEdit(id);
    if (!existingArticle) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Article not found');
    }

    // Kiểm tra quyền: chỉ admin hoặc tác giả mới được xóa
    if (
        userRole !== 'admin' &&
        existingArticle.authorId !== userId &&
        existingArticle.assigneeId !== userId
    ) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'You do not have permission to delete this article'
        );
    }

    await deleteArticle(id);
    return { message: 'Article deleted successfully' };
};

const sendArticleForReview = async (articleId: string, userId: string) => {
    // Kiểm tra bài viết tồn tại
    const existingArticle = await findArticleByIdForEdit(articleId);
    if (!existingArticle) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Article not found');
    }
    const user = await findUserById(userId);
    if (!user) {
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            'Something errors occurred'
        );
    }
    if (!['admin', 'doctor'].includes(user.role)) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'You do not have permission to send articles for review'
        );
    }
    // Chỉ tác giả mới được gửi kiểm duyệt
    if (['published', 'pending_review'].includes(existingArticle.status)) {
        throw new CustomError(
            ErrorType.BAD_REQUEST,
            'Article is already published or pending review'
        );
    }
    if (
        existingArticle.status !== 'reedited' &&
        existingArticle.authorId !== userId &&
        user.role === Role.USER
    ) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'You do not have permission to send this article for review'
        );
    }
    if (
        existingArticle.status === 'reedited' &&
        existingArticle.assigneeId !== userId &&
        user.role === Role.USER
    ) {
        throw new CustomError(
            ErrorType.FORBIDDEN,
            'You do not have permission to send this reedited article for review'
        );
    }
    // Cập nhật trạng thái bài viết thành "pending_review"
    const updatedArticle = await updateArticle(articleId, {
        status: 'pending_review',
    });
    return updatedArticle;
};

const rejectArticleReview = async (
    articleId: string,
    rejectionReason: string
) => {
    // Kiểm tra bài viết tồn tại
    const existingArticle = await findArticleByIdForEdit(articleId);
    if (!existingArticle) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Article not found');
    }
    if (existingArticle.status !== 'pending_review') {
        throw new CustomError(
            ErrorType.BAD_REQUEST,
            'Only articles pending review can be rejected'
        );
    }
    await updateArticle(articleId, {
        status: 'rejected',
        reasonReject: rejectionReason,
    });
    return { message: 'Article review rejected successfully' };
};

// Approval article review
const approvalArticleReview = async (articleId: string) => {
    // Kiểm tra bài viết tồn tại
    const existingArticle = await findArticleByIdForEdit(articleId);
    if (!existingArticle) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Article not found');
    }
    if (existingArticle.status !== 'pending_review') {
        throw new CustomError(
            ErrorType.BAD_REQUEST,
            'Only articles pending review can be approved'
        );
    }
    await updateArticle(articleId, {
        status: 'published',
    });
    return { message: 'Article review approved successfully' };
};

const requestEditArticle = async (articleId: string, assigneeId: string) => {
    // Kiểm tra bài viết tồn tại
    const existingArticle = await findArticleByIdForEdit(articleId);
    if (!existingArticle) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Article not found');
    }
    if (existingArticle.status !== 'published') {
        throw new CustomError(
            ErrorType.BAD_REQUEST,
            'Only published articles can be requested for edit'
        );
    }
    const assigneedUser = await findUserById(assigneeId);
    if (!assigneedUser) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Assignee user not found');
    }
    if (assigneedUser.role !== Role.ADMIN) {
        throw new CustomError(
            ErrorType.BAD_REQUEST,
            'Only admins can be assigned to edit articles'
        );
    }
    await updateArticle(articleId, {
        status: 'reedited',
        assigneeId,
    });
    return { message: 'Article edit requested successfully' };
};

export default {
    getArticleById,
    getArticleBySlug,
    getFeaturedArticles,
    getLatestArticlesByAllCategories,
    getArticlesByCategory,
    getMostViewedArticlesByAllCategories,
    getRelatedArticles,
    getArticles,
    createNewArticle,
    updateExistingArticle,
    deleteExistingArticle,
    sendArticleForReview,
    rejectArticleReview,
    approvalArticleReview,
    requestEditArticle,
};

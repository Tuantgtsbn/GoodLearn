import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Node.js TypeScript API Documentation',
            version: '1.0.0',
            description: 'API documentation for Goodlearn System',
            termsOfService: 'http://example.com/terms/',
            contact: {
                name: 'API Support',
                url: 'http://www.example.com/support',
                email: 'support@example.com',
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT',
            },
        },
        servers: [
            {
                url: 'http://localhost:5000',
                description: 'Development server',
            },
            {
                url: 'https://staging-api.example.com',
                description: 'Staging server',
            },
            {
                url: 'https://api.example.com',
                description: 'Production server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description:
                        'JWT Authorization header using the Bearer scheme',
                },
                apiKey: {
                    type: 'apiKey',
                    in: 'header',
                    name: 'X-API-Key',
                    description: 'API Key for authentication',
                },
            },
            schemas: {
                AuthRegisterRequest: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: {
                            type: 'string',
                            format: 'email',
                            example: 'user@example.com',
                        },
                        password: {
                            type: 'string',
                            minLength: 8,
                            example: 'Password123',
                        },
                    },
                },
                AuthVerifyOtpRequest: {
                    type: 'object',
                    required: ['email', 'otp'],
                    properties: {
                        email: {
                            type: 'string',
                            format: 'email',
                            example: 'user@example.com',
                        },
                        otp: {
                            type: 'string',
                            pattern: '^\\d{6}$',
                            example: '123456',
                        },
                    },
                },
                AuthLoginRequest: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: {
                            type: 'string',
                            format: 'email',
                            example: 'user@example.com',
                        },
                        password: {
                            type: 'string',
                            example: 'Password123',
                        },
                    },
                },
                AuthRefreshTokenRequest: {
                    type: 'object',
                    required: ['refreshToken'],
                    properties: {
                        refreshToken: {
                            type: 'string',
                            example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                        },
                    },
                },
                AuthGoogleRequest: {
                    type: 'object',
                    required: ['idToken'],
                    properties: {
                        idToken: {
                            type: 'string',
                            example:
                                'eyJhbGciOiJSUzI1NiIsImtpZCI6Ij...google-id-token...',
                        },
                    },
                },
                AuthUserBasic: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            example: '01JXXXXXXXXXXXXXXX',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            example: 'user@example.com',
                        },
                        username: {
                            type: 'string',
                            example: 'user',
                        },
                    },
                },
                AuthUserProfile: {
                    allOf: [
                        {
                            $ref: '#/components/schemas/AuthUserBasic',
                        },
                        {
                            type: 'object',
                            properties: {
                                fullName: {
                                    type: 'string',
                                    example: 'Nguyen Van A',
                                },
                                avatarUrl: {
                                    type: 'string',
                                    nullable: true,
                                    example:
                                        'https://ui-avatars.com/api/?background=6366f1&color=fff&name=user',
                                },
                            },
                        },
                    ],
                },
                AuthTokenPair: {
                    type: 'object',
                    properties: {
                        accessToken: {
                            type: 'string',
                            example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                        },
                        refreshToken: {
                            type: 'string',
                            example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                        },
                    },
                },
                AuthRegisterData: {
                    type: 'object',
                    properties: {
                        userId: {
                            type: 'string',
                            example: '01JXXXXXXXXXXXXXXX',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            example: 'user@example.com',
                        },
                    },
                },
                AuthVerifyOtpData: {
                    allOf: [
                        {
                            $ref: '#/components/schemas/AuthTokenPair',
                        },
                        {
                            type: 'object',
                            properties: {
                                user: {
                                    $ref: '#/components/schemas/AuthUserBasic',
                                },
                            },
                        },
                    ],
                },
                AuthLoginData: {
                    allOf: [
                        {
                            $ref: '#/components/schemas/AuthTokenPair',
                        },
                        {
                            type: 'object',
                            properties: {
                                user: {
                                    $ref: '#/components/schemas/AuthUserProfile',
                                },
                            },
                        },
                    ],
                },
                AuthRegisterSuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: {
                            type: 'string',
                            example:
                                'Đăng ký thành công. Vui lòng kiểm tra OTP trong email',
                        },
                        code: { type: 'string', example: '10000' },
                        data: {
                            $ref: '#/components/schemas/AuthRegisterData',
                        },
                    },
                },
                AuthVerifyOtpSuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: {
                            type: 'string',
                            example: 'Xác minh OTP thành công',
                        },
                        code: { type: 'string', example: '10000' },
                        data: {
                            $ref: '#/components/schemas/AuthVerifyOtpData',
                        },
                    },
                },
                AuthLoginSuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: {
                            type: 'string',
                            example: 'Đăng nhập thành công',
                        },
                        code: { type: 'string', example: '10000' },
                        data: {
                            $ref: '#/components/schemas/AuthLoginData',
                        },
                    },
                },
                AuthRefreshTokenSuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: {
                            type: 'string',
                            example: 'Làm mới access token thành công',
                        },
                        code: { type: 'string', example: '10000' },
                        data: {
                            $ref: '#/components/schemas/AuthTokenPair',
                        },
                    },
                },
                AuthUserQuota: {
                    type: 'object',
                    properties: {
                        userId: {
                            type: 'string',
                            example: '01JXXXXXXXXXXXXXXX',
                        },
                        totalCredits: {
                            type: 'integer',
                            example: 100,
                        },
                        usedCredits: {
                            type: 'integer',
                            example: 20,
                        },
                        remainingCredits: {
                            type: 'integer',
                            example: 80,
                        },
                        totalChatMessages: {
                            type: 'integer',
                            example: 200,
                        },
                        usedChatMessages: {
                            type: 'integer',
                            example: 15,
                        },
                        remainingChatMessages: {
                            type: 'integer',
                            example: 185,
                        },
                        totalCreateVideos: {
                            type: 'integer',
                            example: 10,
                        },
                        usedCreateVideos: {
                            type: 'integer',
                            example: 2,
                        },
                        remainingCreateVideos: {
                            type: 'integer',
                            example: 8,
                        },
                        totalFlashcards: {
                            type: 'integer',
                            example: 50,
                        },
                        usedFlashcards: {
                            type: 'integer',
                            example: 5,
                        },
                        remainingFlashcards: {
                            type: 'integer',
                            example: 45,
                        },
                        totalVoiceCalls: {
                            type: 'integer',
                            example: 20,
                        },
                        usedVoiceCalls: {
                            type: 'integer',
                            example: 3,
                        },
                        remainingVoiceCalls: {
                            type: 'integer',
                            example: 17,
                        },
                        lastReconciledAt: {
                            type: 'string',
                            format: 'date-time',
                            nullable: true,
                            example: '2026-04-06T12:34:56.000Z',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2026-04-01T08:00:00.000Z',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2026-04-06T12:34:56.000Z',
                        },
                    },
                },
                UserQuotaSuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: {
                            type: 'string',
                            example: 'Lấy quota người dùng thành công',
                        },
                        code: { type: 'string', example: '10000' },
                        data: {
                            $ref: '#/components/schemas/AuthUserQuota',
                        },
                    },
                },
                AuthGoogleSignupSuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: {
                            type: 'string',
                            example: 'Đăng ký Google thành công',
                        },
                        code: { type: 'string', example: '10000' },
                        data: {
                            $ref: '#/components/schemas/AuthLoginData',
                        },
                    },
                },
                AuthGoogleLoginSuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: {
                            type: 'string',
                            example: 'Đăng nhập Google thành công',
                        },
                        code: { type: 'string', example: '10000' },
                        data: {
                            $ref: '#/components/schemas/AuthLoginData',
                        },
                    },
                },
                // ==================== USER SCHEMA ====================
                User: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            example: '01JXXXXXXXXXXXXXXX',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            example: 'user@example.com',
                        },
                        username: {
                            type: 'string',
                            nullable: true,
                            example: 'johndoe',
                        },
                        fullName: {
                            type: 'string',
                            nullable: true,
                            example: 'Nguyen Van A',
                        },
                        gender: {
                            type: 'string',
                            enum: ['MALE', 'FEMALE', 'OTHER'],
                            nullable: true,
                        },
                        phone: {
                            type: 'string',
                            nullable: true,
                            example: '0123456789',
                        },
                        role: {
                            type: 'string',
                            enum: ['USER', 'ADMIN', 'DOCTOR'],
                            example: 'USER',
                        },
                        gradeLevel: {
                            type: 'integer',
                            nullable: true,
                            example: 10,
                        },
                        dateOfBirth: {
                            type: 'string',
                            format: 'date-time',
                            nullable: true,
                        },
                        avatarUrl: {
                            type: 'string',
                            nullable: true,
                            example: 'https://example.com/avatar.jpg',
                        },
                        bio: {
                            type: 'string',
                            nullable: true,
                            example: 'Student at XYZ University',
                        },
                        isActive: {
                            type: 'boolean',
                            example: true,
                        },
                        isVerified: {
                            type: 'boolean',
                            example: false,
                        },
                        lastLoginAt: {
                            type: 'string',
                            format: 'date-time',
                            nullable: true,
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                    },
                },
                // ==================== CONTACT SCHEMA ====================
                Contact: {
                    type: 'object',
                    properties: {
                        contactId: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        userId: {
                            type: 'string',
                            nullable: true,
                        },
                        fullName: {
                            type: 'string',
                            example: 'Nguyen Van A',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            example: 'user@example.com',
                        },
                        phone: {
                            type: 'string',
                            nullable: true,
                            example: '0123456789',
                        },
                        subject: {
                            type: 'string',
                            nullable: true,
                            example: 'Câu hỏi về dịch vụ',
                        },
                        content: {
                            type: 'string',
                            example: 'Nội dung tin nhắn...',
                        },
                        isRead: {
                            type: 'boolean',
                            example: false,
                        },
                        reply: {
                            type: 'string',
                            nullable: true,
                        },
                        repliedAt: {
                            type: 'string',
                            format: 'date-time',
                            nullable: true,
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        user: {
                            $ref: '#/components/schemas/User',
                            nullable: true,
                        },
                    },
                },
                // ==================== REVIEW APP SCHEMA ====================
                ReviewApp: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        userId: {
                            type: 'string',
                            nullable: true,
                        },
                        rating: {
                            type: 'number',
                            format: 'float',
                            minimum: 1,
                            maximum: 5,
                            example: 4.5,
                        },
                        content: {
                            type: 'string',
                            nullable: true,
                            example: 'Ứng dụng rất hữu ích!',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        user: {
                            $ref: '#/components/schemas/User',
                            nullable: true,
                        },
                    },
                },
                // ==================== ARTICLE SCHEMAS ====================
                Tag: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        name: {
                            type: 'string',
                            example: 'JavaScript',
                        },
                        slug: {
                            type: 'string',
                            example: 'javascript',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        _count: {
                            type: 'object',
                            properties: {
                                articleTags: {
                                    type: 'integer',
                                    example: 5,
                                },
                            },
                        },
                    },
                },
                AddTagDto: {
                    type: 'object',
                    required: ['name'],
                    properties: {
                        name: {
                            type: 'string',
                            minLength: 1,
                            example: 'React',
                        },
                    },
                },
                UpdateTagDto: {
                    type: 'object',
                    properties: {
                        name: {
                            type: 'string',
                            minLength: 1,
                            example: 'React.js',
                        },
                    },
                },
                ArticleTag: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        articleId: { type: 'string', format: 'uuid' },
                        tagId: { type: 'string', format: 'uuid' },
                        tag: {
                            $ref: '#/components/schemas/Tag',
                        },
                    },
                },
                ArticleAuthor: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        fullName: {
                            type: 'string',
                            example: 'Nguyen Van A',
                        },
                        avatarUrl: {
                            type: 'string',
                            nullable: true,
                            example: 'https://example.com/avatar.jpg',
                        },
                    },
                },
                ArticleCategory: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        name: { type: 'string', example: 'Sức khỏe' },
                        slug: { type: 'string', example: 'suc-khoe' },
                    },
                },
                // ==================== CATEGORY SCHEMAS ====================
                Category: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        name: {
                            type: 'string',
                            example: 'Sức khỏe',
                        },
                        slug: {
                            type: 'string',
                            example: 'suc-khoe',
                        },
                        description: {
                            type: 'string',
                            nullable: true,
                            example: 'Bài viết về sức khỏe',
                        },
                        parentId: {
                            type: 'string',
                            format: 'uuid',
                            nullable: true,
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        parent: {
                            $ref: '#/components/schemas/CategoryBrief',
                            nullable: true,
                        },
                        children: {
                            type: 'array',
                            items: {
                                $ref: '#/components/schemas/CategoryBrief',
                            },
                        },
                        _count: {
                            type: 'object',
                            properties: {
                                articles: {
                                    type: 'integer',
                                    example: 10,
                                },
                            },
                        },
                    },
                },
                CategoryBrief: {
                    type: 'object',
                    description: 'Category summary for nested references',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                        },
                        name: {
                            type: 'string',
                        },
                        slug: {
                            type: 'string',
                        },
                    },
                },
                AddCategoryDto: {
                    type: 'object',
                    required: ['name'],
                    properties: {
                        name: {
                            type: 'string',
                            minLength: 1,
                            example: 'Công nghệ',
                        },
                        description: {
                            type: 'string',
                            example: 'Bài viết về công nghệ',
                        },
                        parentId: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                    },
                },
                UpdateCategoryDto: {
                    type: 'object',
                    properties: {
                        name: {
                            type: 'string',
                            minLength: 1,
                            example: 'Công nghệ Information',
                        },
                        description: {
                            type: 'string',
                            example: 'Updated description',
                        },
                        parentId: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                    },
                },
                ArticleFile: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        articleId: { type: 'string', format: 'uuid' },
                        fileId: { type: 'string', format: 'uuid' },
                        usageType: {
                            type: 'string',
                            enum: ['thumbnail', 'content'],
                            example: 'thumbnail',
                        },
                        mediaType: {
                            type: 'string',
                            enum: ['IMAGE', 'VIDEO', 'FILE'],
                            example: 'IMAGE',
                        },
                        file: {
                            $ref: '#/components/schemas/File',
                        },
                    },
                },
                File: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        originalFileName: {
                            type: 'string',
                            example: 'image.jpg',
                        },
                        storedFileName: {
                            type: 'string',
                            example: 'articles/uuid-image.jpg',
                        },
                        mimeType: {
                            type: 'string',
                            example: 'image/jpeg',
                        },
                        sizeBytes: { type: 'integer', example: 102400 },
                        storageUrl: {
                            type: 'string',
                            example: 'articles/uuid-image.jpg',
                        },
                        cdnUrl: {
                            type: 'string',
                            nullable: true,
                            example: 'https://cdn.example.com/image.jpg',
                        },
                    },
                },
                Article: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        title: {
                            type: 'string',
                            example: 'Tips for a Healthy Lifestyle',
                        },
                        content: {
                            type: 'string',
                            example: 'Detailed article content...',
                        },
                        summary: {
                            type: 'string',
                            example: 'A brief summary of the article',
                        },
                        slug: {
                            type: 'string',
                            example: 'tips-for-healthy-lifestyle',
                        },
                        viewCount: {
                            type: 'integer',
                            example: 150,
                        },
                        status: {
                            type: 'string',
                            enum: [
                                'draft',
                                'pending_review',
                                'published',
                                'rejected',
                                'reedited',
                            ],
                            example: 'published',
                        },
                        featured: {
                            type: 'boolean',
                            example: false,
                        },
                        extras: {
                            type: 'object',
                            nullable: true,
                            description: 'Additional metadata (JSON)',
                        },
                        toc: {
                            type: 'object',
                            nullable: true,
                            description: 'Table of contents (JSON)',
                        },
                        publishedAt: {
                            type: 'string',
                            format: 'date-time',
                            nullable: true,
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        authorId: {
                            type: 'string',
                            format: 'uuid',
                        },
                        categoryId: {
                            type: 'string',
                            format: 'uuid',
                        },
                        assigneeId: {
                            type: 'string',
                            format: 'uuid',
                            nullable: true,
                        },
                        reasonReject: {
                            type: 'string',
                            nullable: true,
                        },
                        author: {
                            $ref: '#/components/schemas/ArticleAuthor',
                        },
                        category: {
                            $ref: '#/components/schemas/ArticleCategory',
                        },
                        articleTags: {
                            type: 'array',
                            items: {
                                $ref: '#/components/schemas/ArticleTag',
                            },
                        },
                        articleFiles: {
                            type: 'array',
                            items: {
                                $ref: '#/components/schemas/ArticleFile',
                            },
                        },
                    },
                },
                ArticleBrief: {
                    type: 'object',
                    description: 'Article summary for list views',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                        },
                        title: { type: 'string' },
                        slug: { type: 'string' },
                        summary: { type: 'string', nullable: true },
                        viewCount: { type: 'integer' },
                        status: {
                            type: 'string',
                            enum: [
                                'draft',
                                'pending_review',
                                'published',
                                'rejected',
                                'reedited',
                            ],
                        },
                        featured: { type: 'boolean' },
                        publishedAt: {
                            type: 'string',
                            format: 'date-time',
                            nullable: true,
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        author: {
                            $ref: '#/components/schemas/ArticleAuthor',
                        },
                        category: {
                            $ref: '#/components/schemas/ArticleCategory',
                        },
                        articleTags: {
                            type: 'array',
                            items: {
                                $ref: '#/components/schemas/ArticleTag',
                            },
                        },
                    },
                },
                CategoryWithArticles: {
                    type: 'object',
                    description: 'Category with its latest/most viewed article',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        name: { type: 'string' },
                        slug: { type: 'string' },
                        description: { type: 'string', nullable: true },
                        _count: {
                            type: 'object',
                            properties: {
                                articles: { type: 'integer' },
                            },
                        },
                        latestArticle: {
                            $ref: '#/components/schemas/ArticleBrief',
                            nullable: true,
                        },
                        mostViewedArticle: {
                            $ref: '#/components/schemas/ArticleBrief',
                            nullable: true,
                        },
                    },
                },
                PaginationMetadata: {
                    type: 'object',
                    properties: {
                        page: { type: 'integer', example: 1 },
                        limit: { type: 'integer', example: 10 },
                        totalItems: { type: 'integer' },
                        totalPages: { type: 'integer' },
                        hasNext: { type: 'boolean' },
                        hasPrev: { type: 'boolean' },
                    },
                },
                CreateArticleRequest: {
                    type: 'object',
                    required: ['title', 'content', 'categoryId'],
                    properties: {
                        title: {
                            type: 'string',
                            minLength: 3,
                            example: 'Bài viết mới',
                        },
                        content: {
                            type: 'string',
                            minLength: 10,
                            example: 'Nội dung bài viết...',
                        },
                        summary: {
                            type: 'string',
                            example: 'Tóm tắt bài viết',
                        },
                        slug: {
                            type: 'string',
                            example: 'bai-viet-moi',
                        },
                        categoryId: {
                            type: 'string',
                            format: 'uuid',
                        },
                        tagIds: {
                            type: 'array',
                            items: { type: 'string', format: 'uuid' },
                            example: ['tag-uuid-1', 'tag-uuid-2'],
                        },
                        status: {
                            type: 'string',
                            enum: [
                                'draft',
                                'pending_review',
                                'published',
                                'rejected',
                                'reedited',
                            ],
                            default: 'draft',
                        },
                        featured: {
                            type: 'string',
                            enum: ['true', 'false', '1', '0'],
                            default: 'false',
                            description: 'String boolean ("true"/"false")',
                        },
                        extras: {
                            type: 'string',
                            description: 'JSON string of additional metadata',
                        },
                        toc: {
                            type: 'string',
                            description: 'JSON string of table of contents',
                        },
                    },
                },
                UpdateArticleRequest: {
                    type: 'object',
                    properties: {
                        title: {
                            type: 'string',
                            minLength: 3,
                            example: 'Updated Title',
                        },
                        content: {
                            type: 'string',
                            minLength: 10,
                            example: 'Updated content...',
                        },
                        summary: { type: 'string' },
                        slug: { type: 'string' },
                        categoryId: {
                            type: 'string',
                            format: 'uuid',
                        },
                        tagIds: {
                            type: 'array',
                            items: { type: 'string', format: 'uuid' },
                            description: 'New list of tag IDs (sync operation)',
                        },
                        status: {
                            type: 'string',
                            enum: [
                                'draft',
                                'pending_review',
                                'published',
                                'rejected',
                                'reedited',
                            ],
                        },
                        featured: {
                            type: 'string',
                            enum: ['true', 'false', '1', '0'],
                            description: 'String boolean ("true"/"false")',
                        },
                        extras: {
                            type: 'string',
                            description: 'JSON string of additional metadata',
                        },
                        toc: {
                            type: 'string',
                            description: 'JSON string of table of contents',
                        },
                    },
                },
                // ==================== SONG SCHEMAS ====================
                SongFiles: {
                    type: 'object',
                    properties: {
                        thumbnail: { type: 'string', nullable: true },
                        lrc: { type: 'string', nullable: true },
                        audio_original: { type: 'string', nullable: true },
                        audio_karaoke: { type: 'string', nullable: true },
                    },
                },
                Song: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        title: { type: 'string' },
                        artists: {
                            type: 'array',
                            items: { type: 'string' },
                        },
                        genre: { type: 'string', nullable: true },
                        durationSeconds: { type: 'number', nullable: true },
                        hasReferenceAudio: { type: 'boolean' },
                        createdAt: { type: 'string', format: 'date-time' },
                        songFiles: { $ref: '#/components/schemas/SongFiles' },
                    },
                },
                SongScore: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        totalScore: { type: 'number' },
                        grade: { type: 'string' },
                        user: {
                            type: 'object',
                            properties: {
                                id: { type: 'string' },
                                fullName: { type: 'string' },
                                avatarUrl: { type: 'string', nullable: true },
                            },
                        },
                    },
                },
            },
            responses: {
                SuccessResponse: {
                    description: 'Success response',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    success: {
                                        type: 'boolean',
                                        example: true,
                                    },
                                    message: {
                                        type: 'string',
                                        example: 'Success',
                                    },
                                    data: {
                                        type: 'object',
                                        example: {},
                                    },
                                },
                            },
                        },
                    },
                },
                UnauthorizedError: {
                    description: 'Access token is missing or invalid',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    success: {
                                        type: 'boolean',
                                        example: false,
                                    },
                                    message: {
                                        type: 'string',
                                        example:
                                            'Access denied. No token provided.',
                                    },
                                    error: {
                                        type: 'string',
                                        example: 'UNAUTHORIZED',
                                    },
                                },
                            },
                        },
                    },
                },
                ForbiddenError: {
                    description: 'Access denied or insufficient permissions',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    success: {
                                        type: 'boolean',
                                        example: false,
                                    },
                                    message: {
                                        type: 'string',
                                        example: 'Access denied',
                                    },
                                    error: {
                                        type: 'string',
                                        example: 'FORBIDDEN',
                                    },
                                },
                            },
                        },
                    },
                },
                ValidationError: {
                    description: 'Validation error',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    success: {
                                        type: 'boolean',
                                        example: false,
                                    },
                                    message: {
                                        type: 'string',
                                        example: 'Validation failed',
                                    },
                                    error: {
                                        type: 'string',
                                        example: 'VALIDATION_ERROR',
                                    },
                                    details: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            properties: {
                                                field: {
                                                    type: 'string',
                                                },
                                                message: {
                                                    type: 'string',
                                                },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                NotFoundError: {
                    description: 'Resource not found',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    success: {
                                        type: 'boolean',
                                        example: false,
                                    },
                                    message: {
                                        type: 'string',
                                        example: 'Resource not found',
                                    },
                                    error: {
                                        type: 'string',
                                        example: 'NOT_FOUND',
                                    },
                                },
                            },
                        },
                    },
                },
                ServerError: {
                    description: 'Internal server error',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    success: {
                                        type: 'boolean',
                                        example: false,
                                    },
                                    message: {
                                        type: 'string',
                                        example: 'Internal server error',
                                    },
                                    error: {
                                        type: 'string',
                                        example: 'INTERNAL_SERVER_ERROR',
                                    },
                                },
                                example: {
                                    success: false,
                                    message: 'Internal server error',
                                    error: 'INTERNAL_SERVER_ERROR',
                                },
                            },
                        },
                    },
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: [
        './src/routes/*.ts',
        './src/controllers/*.ts',
        './src/models/*.ts',
        './src/docs/schemas/*.ts',
    ],
};

const specs = swaggerJsdoc(options);

// Swagger UI options
const swaggerUiOptions = {
    explorer: true,
    swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        // Enable export to Postman and other formats
        showExtensions: true,
        showCommonExtensions: true,
        // Add Postman export button
        plugins: [
            {
                statePlugins: {
                    spec: {
                        wrapActions: {
                            updateSpec: (oriAction: any) => (spec: any) => {
                                return oriAction(spec);
                            },
                        },
                    },
                },
            },
        ],
    },
    customCss: `
    :root {
        color-scheme: light;
    }
    .swagger-ui .topbar { 
      display: none 
    }
    .swagger-ui .info .title {
      color: #3b82f6;
    }
    .swagger-ui .info {
      margin-bottom: 20px;
    }
    .opblock-summary-operation-id {
        display: none;
    }
  `,
    customSiteTitle: 'API Documentation | Goodlearn System',
    // Add custom JS to enable Postman export
    customJs: '/swagger-download-btn.js',
};

export { specs, swaggerUi, swaggerUiOptions };

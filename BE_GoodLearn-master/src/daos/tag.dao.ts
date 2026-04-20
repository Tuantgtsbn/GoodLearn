import prisma from '@src/config/prisma';
import { createQueryBuilder } from '@src/helpers/queryBuilder';
import { PaginationQuery } from '@src/types/common/api.types';
import {
    AddTagDataDto,
    GetTagsDataDto,
    UpdateTagDataDto,
} from '@src/dtos/tag.dto';
import { Prisma } from '@prisma/client';
import slugify from 'slugify';

export const findTags = async (options: GetTagsDataDto) => {
    const queryBuilder = createQueryBuilder('tag');

    const pagination: PaginationQuery = {
        page: options.page || '1',
        limit: options.limit,
        sortBy: options.sortBy || 'name',
        sortOrder: options.sortOrder || 'asc',
        search: options.search || '',
    };

    const whereCondition: Prisma.TagWhereInput = {};

    if (options.search) {
        whereCondition.name = {
            contains: options.search,
            mode: 'insensitive',
        };
    }

    return await queryBuilder.findManyWithPagination(
        {
            where: whereCondition,
            include: {
                _count: {
                    select: {
                        articleTags: true,
                    },
                },
            },
        },
        pagination
    );
};

export const findTagById = async (id: string) => {
    return prisma.tag.findUnique({
        where: { id },
        include: {
            _count: {
                select: {
                    articleTags: true,
                },
            },
        },
    });
};

export const findTagBySlug = async (slug: string) => {
    return prisma.tag.findUnique({
        where: { slug },
        include: {
            _count: {
                select: {
                    articleTags: true,
                },
            },
        },
    });
};

export const findTagByName = async (name: string) => {
    return prisma.tag.findFirst({
        where: {
            name: {
                equals: name,
                mode: 'insensitive',
            },
        },
    });
};

export const createTag = async (data: AddTagDataDto) => {
    const { name } = data;
    const slug = slugify(name, { lower: true, strict: true });

    return prisma.tag.create({
        data: {
            name,
            slug,
        },
    });
};

export const updateTag = async (
    id: string,
    data: Partial<UpdateTagDataDto>
) => {
    const tagData: Prisma.TagUpdateInput = {};

    if (data.name) {
        tagData.name = data.name;
        tagData.slug = slugify(data.name, { lower: true, strict: true });
    }

    return prisma.tag.update({
        where: { id },
        data: tagData,
    });
};

export const deleteTag = async (id: string) => {
    return prisma.tag.delete({
        where: { id },
    });
};

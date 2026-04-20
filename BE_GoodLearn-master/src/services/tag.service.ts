import {
    AddTagDataDto,
    GetTagsDataDto,
    UpdateTagDataDto,
} from '@src/dtos/tag.dto';
import * as tagDao from '@src/daos/tag.dao';
import { CustomError, ErrorType } from '@src/core/Error';

const createTag = async (data: AddTagDataDto) => {
    const { name } = data;

    const existingTag = await tagDao.findTagByName(name);
    if (existingTag) {
        throw new CustomError(
            ErrorType.BAD_REQUEST,
            'Tag with this name already exists'
        );
    }

    const newTag = await tagDao.createTag(data);
    return newTag;
};

const getTags = async (query: GetTagsDataDto) => {
    const { search, ...rest } = query;
    const options = {
        ...rest,
        ...(search && { search }),
    };
    const tags = await tagDao.findTags(options);
    return tags;
};

const getTagById = async (id: string) => {
    const tag = await tagDao.findTagById(id);
    if (!tag) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Tag not found');
    }
    return tag;
};

const getTagBySlug = async (slug: string) => {
    const tag = await tagDao.findTagBySlug(slug);
    if (!tag) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Tag not found');
    }
    return tag;
};

const updateTag = async (id: string, data: Partial<UpdateTagDataDto>) => {
    const tag = await tagDao.findTagById(id);
    if (!tag) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Tag not found');
    }

    if (data.name && data.name !== tag.name) {
        const existingTag = await tagDao.findTagByName(data.name);
        if (existingTag && existingTag.id !== id) {
            throw new CustomError(
                ErrorType.BAD_REQUEST,
                'Tag with this name already exists'
            );
        }
    }

    const updatedTag = await tagDao.updateTag(id, data);
    return updatedTag;
};

const deleteTag = async (id: string) => {
    const tag = await tagDao.findTagById(id);
    if (!tag) {
        throw new CustomError(ErrorType.NOT_FOUND, 'Tag not found');
    }

    if (tag._count.articleTags > 0) {
        throw new CustomError(
            ErrorType.BAD_REQUEST,
            'Cannot delete tag with associated articles. Please remove them first.'
        );
    }

    await tagDao.deleteTag(id);
};

export default {
    createTag,
    getTags,
    getTagById,
    getTagBySlug,
    updateTag,
    deleteTag,
};

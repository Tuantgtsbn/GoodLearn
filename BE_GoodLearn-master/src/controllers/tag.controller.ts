import { Request, Response } from 'express';
import tagService from '@src/services/tag.service';
import { SuccessResponse } from '@src/core/ApiResponse';
import { AddTagDataDto, GetTagsDataDto } from '@src/dtos/tag.dto';

const createTag = async (
    req: Request<{}, {}, AddTagDataDto>,
    res: Response
) => {
    const newTag = await tagService.createTag(req.body);
    return new SuccessResponse(newTag, 'Tag created successfully').send(res);
};

const getTags = async (req: Request, res: Response) => {
    const tags = await tagService.getTags(
        req.query as unknown as GetTagsDataDto
    );
    return new SuccessResponse(
        tags.data,
        'Tags retrieved successfully',
        tags.metadata
    ).send(res);
};

const getTagById = async (req: Request<{ id: string }, {}>, res: Response) => {
    const { id } = req.params;
    const tag = await tagService.getTagById(id!);
    return new SuccessResponse(tag, 'Tag retrieved successfully').send(res);
};

const getTagBySlug = async (
    req: Request<{ slug: string }, {}>,
    res: Response
) => {
    const { slug } = req.params;
    const tag = await tagService.getTagBySlug(slug!);
    return new SuccessResponse(tag, 'Tag retrieved successfully').send(res);
};

const updateTag = async (req: Request<{ id: string }, {}>, res: Response) => {
    const { id } = req.params;
    const updatedTag = await tagService.updateTag(id!, req.body);
    return new SuccessResponse(updatedTag, 'Tag updated successfully').send(
        res
    );
};

const deleteTag = async (req: Request<{ id: string }, {}>, res: Response) => {
    const { id } = req.params;
    await tagService.deleteTag(id!);
    return new SuccessResponse({}, 'Tag deleted successfully').send(res);
};

export default {
    createTag,
    getTags,
    getTagById,
    getTagBySlug,
    updateTag,
    deleteTag,
};

import { Request, Response } from 'express';
import { SuccessResponse } from '@src/core/ApiResponse';
import { CreateContactDataDto } from '@src/dtos/contact.dto';
import contactService from '@src/services/contact.service';

const submitContact = async (req: Request, res: Response) => {
    const body = req.body as CreateContactDataDto;
    const user = req.user;
    const contactData = { ...body };
    let userId: string | undefined;

    if (user) {
        userId = user.id;
        if (!body.email && user.email) {
            contactData.email = user.email;
        }
    }

    const result = await contactService.submitContact(contactData, userId);

    const message = user
        ? `Cảm ơn ${user.username}! Chúng tôi đã nhận được tin nhắn của bạn và sẽ phản hồi sớm nhất có thể.`
        : 'Cảm ơn bạn đã gửi phản hồi! Chúng tôi sẽ trả lời email của bạn sớm nhất có thể.';

    return new SuccessResponse(result, message).send(res);
};

export default {
    submitContact,
};

import { CreateContactDataDto } from '@src/dtos/contact.dto';
import { createContact } from '@src/daos/contact.dao';
import { CustomError, ErrorType } from '@src/core/Error';

const submitContact = async (data: CreateContactDataDto, userId?: string) => {
    try {
        const contactData = {
            ...data,
            ...(userId ? { userId } : {}),
        };
        const contact = await createContact(contactData);
        return contact;
    } catch (error: any) {
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            'Unable to send the contact message. Please try again later.'
        );
    }
};

export default {
    submitContact,
};

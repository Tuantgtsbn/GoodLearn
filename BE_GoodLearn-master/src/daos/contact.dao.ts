import { CreateContactDataDto } from '@src/dtos/contact.dto';
import { createQueryBuilder } from '@src/helpers/queryBuilder';

const contactQuery = createQueryBuilder('contact');

export const createContact = async (
    data: CreateContactDataDto & { userId?: string }
) => {
    return contactQuery.create({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone ?? null,
        subject: data.subject ?? null,
        content: data.content,
        ...(data?.userId ? { user: { connect: { id: data?.userId } } } : {}),
    });
};

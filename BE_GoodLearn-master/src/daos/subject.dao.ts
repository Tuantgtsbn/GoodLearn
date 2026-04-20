import { createQueryBuilder } from '@src/helpers/queryBuilder';

type SearchSubjectQuery = {
    search?: string;
    page?: string;
    limit?: string;
};

const getListSubjects = async (queries: SearchSubjectQuery) => {
    const subjectQuery = createQueryBuilder('subject');
    return subjectQuery.findManyWithPagination(
        {
            where: queries.search
                ? {
                      subjectName: {
                          contains: queries.search,
                          mode: 'insensitive',
                      },
                  }
                : {},
            orderBy: { createdAt: 'desc' },
        },
        {
            page: queries.page || '1',
            limit: queries.limit,
        }
    );
};

export default {
    getListSubjects,
};

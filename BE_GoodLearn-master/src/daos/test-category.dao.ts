import { createQueryBuilder } from '@src/helpers/queryBuilder';

type SearchTestCategoriesQuery = {
    search?: string;
    page?: string;
    limit?: string;
};

const getListTestCategories = async (queries: SearchTestCategoriesQuery) => {
    const testCategoryQuery = createQueryBuilder('testCategory');
    return testCategoryQuery.findManyWithPagination(
        {
            where: queries.search
                ? {
                      categoryName: {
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
    getListTestCategories,
};

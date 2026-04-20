import testCategoryDao from '@src/daos/test-category.dao';

type SearchTestCategoriesQuery = {
    search?: string;
    page?: string;
    limit?: string;
};

const getListTestCategories = async (query: SearchTestCategoriesQuery) => {
    return testCategoryDao.getListTestCategories(query);
};

export default {
    getListTestCategories,
};

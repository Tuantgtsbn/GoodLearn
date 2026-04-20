import subjectDao from '@src/daos/subject.dao';

const getListSubjects = async (queries) => {
    return subjectDao.getListSubjects(queries);
};

export default {
    getListSubjects,
};

// backend/src/routes/adminSubjectRoutes.js
const express = require('express');
const router = express.Router();
const {
    createSubject,
    getAllSubjects,
    getSubjectById,
    updateSubject,
    deleteSubject,
    deleteMultipleSubjects // 导入新函数
} = require('../controllers/subjectController');

// (新增) 批量删除路由
router.post('/bulk-delete', deleteMultipleSubjects);

router.post('/', createSubject);
router.get('/', getAllSubjects);
router.get('/:id', getSubjectById);
router.put('/:id', updateSubject);
router.delete('/:id', deleteSubject);

module.exports = router;
// backend/src/routes/adminExamRoutes.js
const express = require('express');
const router = express.Router();
const {
    getAllExams,
    getExamById,
    createExam,
    updateExam,
    deleteExam,
    deleteMultipleExams // 导入新函数
} = require('../controllers/adminExamController');

const {
    getAssociatedQuestions,
    associateQuestions,
    dissociateQuestion
} = require('../controllers/adminExamQuestionController');

// (新增) 批量删除路由
router.post('/bulk-delete', deleteMultipleExams);

router.get('/', getAllExams);
router.post('/', createExam);
router.get('/:id', getExamById);
router.put('/:id', updateExam);
router.delete('/:id', deleteExam);

// --- 试卷与题目的关联路由 ---
router.get('/:examId/questions', getAssociatedQuestions);
router.post('/:examId/questions/associate', associateQuestions);
router.delete('/:examId/questions/:questionId/dissociate', dissociateQuestion);

module.exports = router;
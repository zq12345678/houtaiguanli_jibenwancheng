// backend/src/routes/adminExamRoutes.js
const express = require('express');
const router = express.Router();
const {
    getAllExams,
    getExamById,
    createExam,
    updateExam,
    deleteExam
} = require('../controllers/adminExamController');

// 1. 导入新的控制器
const {
    getAssociatedQuestions,
    associateQuestions,
    dissociateQuestion
} = require('../controllers/adminExamQuestionController');


router.get('/', getAllExams);
router.post('/', createExam);
router.get('/:id', getExamById);
router.put('/:id', updateExam);
router.delete('/:id', deleteExam);

// --- 核心修改：定义新的、精确的路由规则 ---
// GET /api/admin/exams/:examId/questions -> 获取试卷的题目列表
router.get('/:examId/questions', getAssociatedQuestions);

// POST /api/admin/exams/:examId/questions/associate -> 批量关联题目
router.post('/:examId/questions/associate', associateQuestions);

// DELETE /api/admin/exams/:examId/questions/:questionId/dissociate -> 解除单个题目关联
router.delete('/:examId/questions/:questionId/dissociate', dissociateQuestion);


module.exports = router;
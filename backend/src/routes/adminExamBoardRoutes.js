// backend/src/routes/adminExamBoardRoutes.js
const express = require('express');
const router = express.Router();
const {
    createExamBoard,
    getAllExamBoards,
    updateExamBoard,
    deleteExamBoard,
    deleteMultipleExamBoards // 导入新函数
} = require('../controllers/examBoardController');

// 注意：我们将批量删除的路由放在最前面
// 使用 POST 是因为 DELETE 请求通常不建议携带请求体（body）
router.post('/bulk-delete', deleteMultipleExamBoards);

router.post('/', createExamBoard);
router.get('/', getAllExamBoards);
router.put('/:id', updateExamBoard);
router.delete('/:id', deleteExamBoard);

module.exports = router;
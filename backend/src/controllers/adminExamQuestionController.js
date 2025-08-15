// backend/src/controllers/adminExamQuestionController.js

const prisma = require('../config/prismaClient');

// 获取一份试卷中已关联的所有题目
const getAssociatedQuestions = async (req, res) => {
    try {
        const { examId } = req.params;
        const examQuestions = await prisma.examQuestion.findMany({
            where: { examId },
            include: {
                question: { // 包含完整的题目信息
                    include: {
                        knowledgePoints: true, // 也包含题目的知识点
                    },
                },
            },
            orderBy: {
                order: 'asc', // 按题号排序
            },
        });

        // 提取完整的题目信息，并附上题号
        const questions = examQuestions.map(eq => ({
            ...eq.question,
            order: eq.order, // 将题号附加到题目对象上
        }));

        res.status(200).json(questions);
    } catch (error) {
        console.error("获取试卷题目失败:", error);
        res.status(500).json({ error: '获取试卷题目失败' });
    }
};

// 将一组题目批量关联到一份试卷
const associateQuestions = async (req, res) => {
    try {
        const { examId } = req.params;
        const { questionIds } = req.body; // 这是一个题目ID的数组

        if (!questionIds || !Array.isArray(questionIds)) {
            return res.status(400).json({ error: '请求体需要一个questionIds数组' });
        }

        // TODO: 将来可以优化，获取当前最大的题号，并在此基础上递增
        let currentOrder = 1;

        const associationData = questionIds.map((qId, index) => ({
            examId: examId,
            questionId: qId,
            order: currentOrder + index,
        }));

        await prisma.examQuestion.createMany({
            data: associationData,
            skipDuplicates: true, // 如果已存在，则跳过
        });

        res.status(201).json({ message: '题目关联成功' });
    } catch (error) {
        console.error("关联题目失败:", error);
        res.status(500).json({ error: '关联题目失败' });
    }
};

// 从试卷中移除一道题目的关联
const dissociateQuestion = async (req, res) => {
    try {
        const { examId, questionId } = req.params;

        await prisma.examQuestion.delete({
            where: {
                examId_questionId: { // 使用复合主键进行定位
                    examId: examId,
                    questionId: questionId,
                },
            },
        });

        res.status(204).send(); // 204 No Content
    } catch (error) {
        console.error("移除题目关联失败:", error);
        res.status(500).json({ error: '移除题目关联失败' });
    }
};

module.exports = {
    getAssociatedQuestions,
    associateQuestions,
    dissociateQuestion,
};
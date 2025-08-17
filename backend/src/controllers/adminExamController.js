// backend/src/controllers/adminExamController.js
const prisma = require('../config/prismaClient');

const getAllExams = async (req, res) => {
    try {
        const { subjectId } = req.query;
        const whereClause = {};
        if (subjectId) {
            whereClause.subjectId = parseInt(subjectId);
        }
        const exams = await prisma.exam.findMany({
            where: whereClause,
            include: {
                subject: true,
                createdBy: { select: { name: true } }
            },
            orderBy: { createdAt: 'desc' },
        });
        res.status(200).json(exams);
    } catch (error) {
        res.status(500).json({ error: '获取试卷列表失败' });
    }
};

const getExamById = async (req, res) => {
    try {
        const { id } = req.params;
        const exam = await prisma.exam.findUnique({
            where: { id },
            include: { subject: true }
        });
        if (!exam) return res.status(404).json({ error: '试卷未找到' });
        res.status(200).json(exam);
    } catch (error) {
        res.status(500).json({ error: '获取试卷详情失败' });
    }
};

const createExam = async (req, res) => {
    try {
        const { title, durationMinutes, subjectId, examType } = req.body;
        const creatorId = req.user.id;

        const newExam = await prisma.exam.create({
            data: {
                title,
                durationMinutes: parseInt(durationMinutes),
                subjectId: parseInt(subjectId),
                examType: examType || 'PRACTICE',
                createdById: creatorId,
            },
        });
        res.status(201).json(newExam);

    } catch (error) {
        console.error("创建试卷失败:", error);
        res.status(500).json({ error: '创建试卷失败' });
    }
};

const updateExam = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, durationMinutes, examType } = req.body;

        if (!title || !durationMinutes || !examType) {
            return res.status(400).json({ error: '所有字段都不能为空。' });
        }

        const updatedExam = await prisma.exam.update({
            where: { id },
            data: {
                title,
                durationMinutes: parseInt(durationMinutes),
                examType,
            },
        });
        res.status(200).json(updatedExam);
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: `ID 为 ${req.params.id} 的试卷不存在。` });
        }
        res.status(500).json({ error: '更新试卷失败' });
    }
};

// (核心修改) 删除单个试卷，自动级联删除关联
const deleteExam = async (req, res) => {
    try {
        const { id } = req.params;
        // Prisma Schema 中设置了 onDelete: Cascade，因此删除 Exam 会自动删除关联的 ExamQuestion
        await prisma.exam.delete({ where: { id } });
        res.status(204).send();
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: `ID 为 ${req.params.id} 的试卷不存在。` });
        }
        res.status(500).json({ error: '删除试卷失败' });
    }
};

// (新增) 批量删除试卷
const deleteMultipleExams = async (req, res) => {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: '需要提供一个包含ID的数组。' });
    }

    try {
        // Prisma 的 deleteMany 会自动处理级联删除（基于 Schema 定义）
        await prisma.exam.deleteMany({
            where: { id: { in: ids } },
        });

        res.status(204).send();
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: '一个或多个指定的试卷不存在。' });
        }
        console.error('批量删除试卷时发生错误:', error);
        res.status(500).json({ error: '批量删除试卷时发生内部错误。' });
    }
};

module.exports = {
    getAllExams,
    getExamById,
    createExam,
    updateExam,
    deleteExam,
    deleteMultipleExams, // 导出新函数
};
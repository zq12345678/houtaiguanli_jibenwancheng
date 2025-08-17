// backend/src/controllers/subjectController.js
const prisma = require('../config/prismaClient');

const createSubject = async (req, res) => {
    try {
        const { name, examBoardId } = req.body;
        if (!name || !examBoardId) {
            return res.status(400).json({ error: '学科名称 (name) 和考试局ID (examBoardId) 不能为空' });
        }
        const newSubject = await prisma.subject.create({
            data: {
                name: name,
                examBoardId: parseInt(examBoardId),
            },
        });
        res.status(201).json(newSubject);
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(409).json({ error: '该考试局下已存在同名学科。' });
        }
        console.error(error);
        res.status(500).json({ error: '创建学科时发生错误' });
    }
};

const getAllSubjects = async (req, res) => {
    try {
        const { examBoardId } = req.query;
        const whereClause = {};
        if (examBoardId) {
            whereClause.examBoardId = parseInt(examBoardId);
        }

        const subjects = await prisma.subject.findMany({
            where: whereClause,
            include: { examBoard: true },
            orderBy: { createdAt: 'desc' }
        });
        res.status(200).json(subjects);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: '获取学科列表时发生错误' });
    }
};

const getSubjectById = async (req, res) => {
    try {
        const { id } = req.params;
        const subject = await prisma.subject.findUnique({
            where: { id: parseInt(id) },
        });
        if (!subject) {
            return res.status(404).json({ error: '学科未找到' });
        }
        res.status(200).json(subject);
    } catch (error) {
        res.status(500).json({ error: '获取学科详情失败' });
    }
};

const updateSubject = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, examBoardId } = req.body;
        if (!name || !examBoardId) {
            return res.status(400).json({ error: '学科名称和考试局ID均不能为空。' });
        }
        const updatedSubject = await prisma.subject.update({
            where: { id: parseInt(id) },
            data: {
                name,
                examBoardId: parseInt(examBoardId)
            },
        });
        res.status(200).json(updatedSubject);
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: `ID 为 ${req.params.id} 的学科不存在。` });
        }
        if (error.code === 'P2002') {
            return res.status(409).json({ error: '该考试局下已存在同名学科。' });
        }
        res.status(500).json({ error: '更新学科时发生错误' });
    }
};

// (核心修改) 简化删除逻辑，使其总是级联删除
const deleteSubject = async (req, res) => {
    try {
        const { id } = req.params;
        const subjectId = parseInt(id);

        // 使用事务一次性完成所有删除操作
        await prisma.$transaction(async (tx) => {
            const subjectIds = [subjectId];
            await tx.examQuestion.deleteMany({ where: { exam: { subjectId: { in: subjectIds } } } });
            await tx.exam.deleteMany({ where: { subjectId: { in: subjectIds } } });
            await tx.question.deleteMany({ where: { subjectId: { in: subjectIds } } });
            await tx.knowledgePoint.deleteMany({ where: { subjectId: { in: subjectIds } } });
            await tx.subject.delete({ where: { id: subjectId } });
        });

        res.status(204).send();
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: `ID 为 ${req.params.id} 的学科不存在。` });
        }
        res.status(500).json({ error: '删除学科时发生错误' });
    }
};

const deleteMultipleSubjects = async (req, res) => {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: '需要提供一个包含ID的数组。' });
    }
    const subjectIds = ids.map(id => parseInt(id));

    try {
        await prisma.$transaction(async (tx) => {
            await tx.examQuestion.deleteMany({ where: { exam: { subjectId: { in: subjectIds } } } });
            await tx.exam.deleteMany({ where: { subjectId: { in: subjectIds } } });
            await tx.question.deleteMany({ where: { subjectId: { in: subjectIds } } });
            await tx.knowledgePoint.deleteMany({ where: { subjectId: { in: subjectIds } } });
            await tx.subject.deleteMany({ where: { id: { in: subjectIds } } });
        });

        res.status(204).send();
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: '一个或多个指定的学科不存在。' });
        }
        console.error('批量删除学科时发生错误:', error);
        res.status(500).json({ error: '批量删除学科时发生内部错误。' });
    }
};


module.exports = {
    createSubject,
    getAllSubjects,
    getSubjectById,
    updateSubject,
    deleteSubject,
    deleteMultipleSubjects,
};
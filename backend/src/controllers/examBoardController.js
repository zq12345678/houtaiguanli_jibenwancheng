// backend/src/controllers/examBoardController.js
const prisma = require('../config/prismaClient');

const createExamBoard = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) {
            return res.status(400).json({ error: '考试局名称 (name) 不能为空' });
        }
        const newExamBoard = await prisma.examBoard.create({
            data: { name: name },
        });
        res.status(201).json(newExamBoard);
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(409).json({ error: '该考试局名称已存在。' });
        }
        res.status(500).json({ error: '创建考试局时发生错误' });
    }
};

const getAllExamBoards = async (req, res) => {
    try {
        const examBoards = await prisma.examBoard.findMany({
            // --- 核心修复：将排序字段从不存在的 createdAt 改回 id ---
            orderBy: { id: 'asc' },
        });
        res.status(200).json(examBoards);
    } catch (error) {
        res.status(500).json({ error: '获取考试局列表时发生错误' });
    }
};

const updateExamBoard = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        if (!name) {
            return res.status(400).json({ error: '考试局名称 (name) 不能为空' });
        }
        const updatedExamBoard = await prisma.examBoard.update({
            where: { id: parseInt(id) },
            data: { name },
        });
        res.status(200).json(updatedExamBoard);
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: `ID 为 ${req.params.id} 的考试局不存在。` });
        }
        if (error.code === 'P2002') {
            return res.status(409).json({ error: '该考试局名称已存在。' });
        }
        res.status(500).json({ error: '更新考试局时发生错误' });
    }
};

const deleteExamBoard = async (req, res) => {
    const { id } = req.params;
    const boardId = parseInt(id);
    const { cascade } = req.query;

    try {
        if (cascade === 'true') {
            const subjects = await prisma.subject.findMany({
                where: { examBoardId: boardId },
                select: { id: true },
            });
            const subjectIds = subjects.map(s => s.id);

            await prisma.$transaction(async (tx) => {
                await tx.examQuestion.deleteMany({
                    where: { exam: { subjectId: { in: subjectIds } } },
                });
                await tx.exam.deleteMany({
                    where: { subjectId: { in: subjectIds } },
                });
                await tx.question.deleteMany({
                    where: { subjectId: { in: subjectIds } },
                });
                await tx.knowledgePoint.deleteMany({
                    where: { subjectId: { in: subjectIds } },
                });
                await tx.subject.deleteMany({
                    where: { id: { in: subjectIds } },
                });
                await tx.examBoard.delete({
                    where: { id: boardId },
                });
            });

        } else {
            const associatedSubjects = await prisma.subject.count({
                where: { examBoardId: boardId },
            });

            if (associatedSubjects > 0) {
                return res.status(409).json({ error: '无法删除，请先移除该考试局下的所有学科，或选择级联删除。' });
            }

            await prisma.examBoard.delete({
                where: { id: boardId },
            });
        }
        res.status(204).send();
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: `ID 为 ${id} 的考试局不存在。` });
        }
        console.error('删除考试局时发生错误:', error);
        res.status(500).json({ error: '删除考试局时发生内部错误。' });
    }
};

const deleteMultipleExamBoards = async (req, res) => {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: '需要提供一个包含ID的数组。' });
    }

    try {
        await prisma.$transaction(async (tx) => {
            for (const boardId of ids) {
                const subjects = await tx.subject.findMany({
                    where: { examBoardId: boardId },
                    select: { id: true },
                });
                const subjectIds = subjects.map(s => s.id);

                if (subjectIds.length > 0) {
                    await tx.examQuestion.deleteMany({ where: { exam: { subjectId: { in: subjectIds } } } });
                    await tx.exam.deleteMany({ where: { subjectId: { in: subjectIds } } });
                    await tx.question.deleteMany({ where: { subjectId: { in: subjectIds } } });
                    await tx.knowledgePoint.deleteMany({ where: { subjectId: { in: subjectIds } } });
                    await tx.subject.deleteMany({ where: { id: { in: subjectIds } } });
                }

                await tx.examBoard.delete({ where: { id: boardId } });
            }
        });

        res.status(204).send();
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: '一个或多个指定的考试局不存在。' });
        }
        console.error('批量删除考试局时发生错误:', error);
        res.status(500).json({ error: '批量删除考试局时发生内部错误。' });
    }
};

module.exports = {
    createExamBoard,
    getAllExamBoards,
    updateExamBoard,
    deleteExamBoard,
    deleteMultipleExamBoards,
};
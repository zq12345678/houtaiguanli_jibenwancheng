// frontend/src/pages/admin/AdminExamQuestions.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
// 1. 导入 addQuestionsToExam API 和新的弹窗组件
import { getQuestionsForExam, removeQuestionFromExam, addQuestionsToExam } from '../../services/api';
import AddQuestionFromBankModal from './AddQuestionFromBankModal';
import './Admin.css';

const AdminExamQuestions = () => {
    const { examId } = useParams();
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const loadQuestions = useCallback(async () => {
        try {
            setLoading(true);
            const response = await getQuestionsForExam(examId);
            setQuestions(response.data);
        } catch (err) {
            setError('获取试卷题目列表失败。');
        } finally {
            setLoading(false);
        }
    }, [examId]);

    useEffect(() => {
        loadQuestions();
    }, [loadQuestions]);

    const handleRemove = async (questionId) => {
        if (window.confirm('您确定要从此试卷中移除这道题吗？这不会从题库中删除它。')) {
            try {
                await removeQuestionFromExam(examId, questionId);
                alert('题目移除成功！');
                loadQuestions();
            } catch (err) {
                alert('移除失败！');
            }
        }
    };

    // 2. 实现添加题目的处理函数
    const handleAddQuestions = async (selectedQuestionIds) => {
        try {
            await addQuestionsToExam(examId, selectedQuestionIds);
            alert('题目添加成功！');
            setIsModalOpen(false); // 关闭弹窗
            loadQuestions(); // 重新加载列表
        } catch(err) {
            alert('添加题目失败！');
            console.error(err);
        }
    };

    if (loading) return <div className="admin-container"><h1>正在加载题目...</h1></div>;
    if (error) return <div className="admin-container"><h1 className="error-message">{error}</h1></div>;

    return (
        <>
            <div className="admin-container">
                <header className="admin-header">
                    <h1>管理试卷题目</h1>
                    <button onClick={() => setIsModalOpen(true)} className="admin-button primary">
                        + 从题库添加题目
                    </button>
                </header>
                <p className="admin-breadcrumb">
                    <Link to="/admin">仪表盘</Link> &gt;
                    <Link to="/admin/examboards">考试局</Link> &gt;
                    学科 &gt; 试卷 &gt; 题目管理
                </p>

                <div className="admin-table-container">
                    <table className="admin-table">
                        <thead>
                        <tr>
                            <th>题号</th>
                            <th>题干预览</th>
                            <th>类型</th>
                            <th>知识点</th>
                            <th>操作</th>
                        </tr>
                        </thead>
                        <tbody>
                        {questions.map(q => (
                            <tr key={q.id}>
                                <td>{q.order}</td>
                                <td dangerouslySetInnerHTML={{ __html: q.questionText.substring(0, 50) + '...' }} />
                                <td>{q.questionType}</td>
                                <td>
                                    {q.knowledgePoints.map(kp => (
                                        <span key={kp.id} className="admin-tag">{kp.name}</span>
                                    ))}
                                </td>
                                <td>
                                    <Link to={`/admin/questions/edit/${q.id}`} className="admin-button">编辑源题目</Link>
                                    <button onClick={() => handleRemove(q.id)} className="admin-button danger">移除</button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                    {questions.length === 0 && <p style={{ textAlign: 'center', padding: '2rem', fontSize: '1.1rem', color: '#6c757d' }}>这份试卷还没有题目，请从题库添加。</p>}
                </div>
            </div>

            {/* 3. 启用并配置弹窗组件 */}
            {isModalOpen && (
                <AddQuestionFromBankModal
                    examId={examId}
                    existingQuestionIds={questions.map(q => q.id)}
                    onClose={() => setIsModalOpen(false)}
                    onAdd={handleAddQuestions}
                />
            )}
        </>
    );
};

export default AdminExamQuestions;
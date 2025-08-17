// frontend/src/pages/admin/AdminExamQuestions.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { getQuestionsForExam, removeQuestionFromExam, addQuestionsToExam, adminGetExamById } from '../../services/api';
import AdminWorkflowGuide from '../../components/AdminWorkflowGuide'; // 导入新组件
import AddQuestionFromBankModal from './AddQuestionFromBankModal';
import './Admin.css';

const AdminExamQuestions = () => {
    const { examId } = useParams();
    const location = useLocation();
    const [questions, setQuestions] = useState([]);
    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            const [examResponse, questionsResponse] = await Promise.all([
                adminGetExamById(examId),
                getQuestionsForExam(examId)
            ]);
            setExam(examResponse.data);
            setQuestions(questionsResponse.data);
        } catch (err) {
            setError('获取试卷数据失败。');
        } finally {
            setLoading(false);
        }
    }, [examId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleRemove = async (questionId) => {
        if (window.confirm('您确定要从此试卷中移除这道题吗？这不会从题库中删除它。')) {
            try {
                await removeQuestionFromExam(examId, questionId);
                alert('题目移除成功！');
                loadData();
            } catch (err) {
                alert('移除失败！');
            }
        }
    };

    const handleAddQuestions = async (selectedQuestionIds) => {
        try {
            await addQuestionsToExam(examId, selectedQuestionIds);
            alert('题目添加成功！');
            setIsModalOpen(false);
            loadData();
        } catch(err) {
            alert('添加题目失败！');
            console.error(err);
        }
    };

    if (loading || !exam) return <div className="admin-container"><h1>正在加载题目...</h1></div>;
    if (error) return <div className="admin-container"><h1 className="error-message">{error}</h1></div>;

    return (
        <>
            <div className="admin-container">
                <AdminWorkflowGuide activeStepId={2.2} />
                <header className="admin-header">
                    <h1>2B. 管理试卷题目 - {exam.title}</h1>
                    <button onClick={() => setIsModalOpen(true)} className="admin-button primary">
                        + 从题库添加题目
                    </button>
                </header>
                <p className="admin-breadcrumb">
                    <Link to="/admin">仪表盘</Link> &gt;
                    <Link to="/admin/examboards">考试局</Link> &gt;
                    <Link to={`/admin/subjects?examBoardId=${exam.subject.examBoardId}`}>学科</Link> &gt;
                    <Link to={`/admin/exams?subjectId=${exam.subjectId}`}>试卷</Link> &gt; 题目管理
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
                                    <Link to={`/admin/questions/edit/${q.id}`} state={{ from: location.pathname }} className="admin-button">编辑源题目</Link>
                                    <button onClick={() => handleRemove(q.id)} className="admin-button danger">移除</button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                    {questions.length === 0 && <p style={{ textAlign: 'center', padding: '2rem', fontSize: '1.1rem', color: '#6c757d' }}>这份试卷还没有题目，请从题库添加。</p>}
                </div>
            </div>

            {isModalOpen && exam && (
                <AddQuestionFromBankModal
                    examId={examId}
                    subjectId={exam.subjectId}
                    existingQuestionIds={questions.map(q => q.id)}
                    onClose={() => setIsModalOpen(false)}
                    onAdd={handleAddQuestions}
                />
            )}
        </>
    );
};

export default AdminExamQuestions;
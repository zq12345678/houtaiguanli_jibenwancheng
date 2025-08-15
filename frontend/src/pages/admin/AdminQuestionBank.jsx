// frontend/src/pages/admin/AdminQuestionBank.jsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminGetAllQuestions, adminDeleteQuestion } from '../../services/api';
import './Admin.css';

const AdminQuestionBank = () => {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchQuestions = async () => {
        try {
            setLoading(true);
            const response = await adminGetAllQuestions();
            // --- 核心修改：前端排序 ---
            const sortedQuestions = response.data.sort((a, b) => {
                const boardA = a.subject?.examBoard?.name || '';
                const boardB = b.subject?.examBoard?.name || '';
                if (boardA.localeCompare(boardB) !== 0) {
                    return boardA.localeCompare(boardB);
                }
                const subjectA = a.subject?.name || '';
                const subjectB = b.subject?.name || '';
                return subjectA.localeCompare(subjectB);
            });
            setQuestions(sortedQuestions);
        } catch (err) {
            setError('获取题库列表失败，请确保您以管理员身份登录。');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuestions();
    }, []);

    const handleDelete = async (questionId) => {
        if (window.confirm('您确定要永久删除这道题吗？此操作无法撤销。')) {
            try {
                await adminDeleteQuestion(questionId);
                alert('题目删除成功！');
                fetchQuestions();
            } catch (err) {
                alert('删除失败，请稍后重试。');
                console.error(err);
            }
        }
    };

    if (loading) {
        return <div className="admin-container"><h1>正在加载题库...</h1></div>;
    }

    if (error) {
        return <div className="admin-container"><h1 className="error-message">{error}</h1></div>;
    }

    return (
        <div className="admin-container">
            <header className="admin-header">
                <h1>题库管理</h1>
                <Link to="/admin/questions/new" className="admin-button primary">
                    创建新题目
                </Link>
            </header>
            <p className="admin-breadcrumb"><Link to="/admin">仪表盘</Link> &gt; 题库管理</p>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                    <tr>
                        {/* --- 核心修改：列标题变更 --- */}
                        <th>序号</th>
                        <th>题干预览</th>
                        <th>考试局</th>
                        <th>所属学科</th>
                        <th>操作</th>
                    </tr>
                    </thead>
                    <tbody>
                    {questions.map((q, index) => ( // 添加 index
                        <tr key={q.id}>
                            {/* --- 核心修改：显示序号 --- */}
                            <td>{index + 1}</td>
                            <td dangerouslySetInnerHTML={{ __html: q.questionText.substring(0, 70) + '...' }} />
                            {/* --- 核心修改：显示考试局和学科 --- */}
                            <td>{q.subject?.examBoard?.name || 'N/A'}</td>
                            <td>{q.subject?.name || 'N/A'}</td>
                            <td>
                                <Link to={`/admin/questions/edit/${q.id}`} className="admin-button">
                                    编辑
                                </Link>
                                <button onClick={() => handleDelete(q.id)} className="admin-button danger">
                                    删除
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminQuestionBank;
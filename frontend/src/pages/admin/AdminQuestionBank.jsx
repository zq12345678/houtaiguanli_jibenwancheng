// frontend/src/pages/admin/AdminQuestionBank.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { adminGetAllQuestions, adminDeleteQuestion, adminGetAllExamBoards, adminGetAllSubjects } from '../../services/api';
import AdminWorkflowGuide from '../../components/AdminWorkflowGuide'; // 导入新组件
import './Admin.css';

const AdminQuestionBank = () => {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [examBoards, setExamBoards] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [selectedBoardId, setSelectedBoardId] = useState('');
    const [selectedSubjectId, setSelectedSubjectId] = useState('');

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                setLoading(true);
                const [questionsRes, boardsRes, subjectsRes] = await Promise.all([
                    adminGetAllQuestions(),
                    adminGetAllExamBoards(),
                    adminGetAllSubjects()
                ]);

                setQuestions(questionsRes.data);
                setExamBoards(boardsRes.data);
                setSubjects(subjectsRes.data);

            } catch (err) {
                setError('获取页面数据失败，请确保您以管理员身份登录。');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadInitialData();
    }, []);

    const fetchFilteredQuestions = async (boardId, subjectId) => {
        try {
            setLoading(true);
            const params = {};
            if (subjectId) {
                params.subjectId = subjectId;
            } else if (boardId) {
                params.examBoardId = boardId;
            }

            const response = await adminGetAllQuestions(params);
            setQuestions(response.data);
        } catch (err) {
            setError('筛选题目失败。');
        } finally {
            setLoading(false);
        }
    };

    const handleBoardChange = (e) => {
        const boardId = e.target.value;
        setSelectedBoardId(boardId);
        setSelectedSubjectId('');
        fetchFilteredQuestions(boardId, '');
    };

    const handleSubjectChange = (e) => {
        const subjectId = e.target.value;
        setSelectedSubjectId(subjectId);
        fetchFilteredQuestions(selectedBoardId, subjectId);
    };

    const clearFilters = () => {
        setSelectedBoardId('');
        setSelectedSubjectId('');
        fetchFilteredQuestions('', '');
    };

    const availableSubjects = useMemo(() => {
        if (!selectedBoardId) {
            return [];
        }
        return subjects.filter(s => s.examBoardId === parseInt(selectedBoardId));
    }, [selectedBoardId, subjects]);


    const handleDelete = async (questionId) => {
        if (window.confirm('您确定要永久删除这道题吗？此操作无法撤销。')) {
            try {
                await adminDeleteQuestion(questionId);
                alert('题目删除成功！');
                fetchFilteredQuestions(selectedBoardId, selectedSubjectId);
            } catch (err) {
                alert('删除失败，请稍后重试。');
                console.error(err);
            }
        }
    };

    const sortedQuestions = useMemo(() => {
        return [...questions].sort((a, b) => {
            const boardA = a.subject?.examBoard?.name || '';
            const boardB = b.subject?.examBoard?.name || '';
            if (boardA.localeCompare(boardB) !== 0) return boardA.localeCompare(boardB);
            const subjectA = a.subject?.name || '';
            const subjectB = b.subject?.name || '';
            return subjectA.localeCompare(subjectB);
        });
    }, [questions]);


    return (
        <div className="admin-container">
            <AdminWorkflowGuide activeStepId={2.1} />
            <header className="admin-header">
                <h1>2A. 题库管理</h1>
                <Link to="/admin/questions/new" className="admin-button primary">
                    创建新题目
                </Link>
            </header>
            <p className="admin-breadcrumb"><Link to="/admin">仪表盘</Link> &gt; 题库管理</p>

            <div className="admin-filters">
                <select value={selectedBoardId} onChange={handleBoardChange}>
                    <option value="">-- 按考试局筛选 --</option>
                    {examBoards.map(board => (
                        <option key={board.id} value={board.id}>{board.name}</option>
                    ))}
                </select>
                <select value={selectedSubjectId} onChange={handleSubjectChange} disabled={!selectedBoardId}>
                    <option value="">-- 按学科筛选 --</option>
                    {availableSubjects.map(subject => (
                        <option key={subject.id} value={subject.id}>{subject.name}</option>
                    ))}
                </select>
                <button onClick={clearFilters} className="admin-button">清除筛选</button>
            </div>

            {loading && <p>正在加载题目...</p>}
            {error && <p className="error-message">{error}</p>}

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                    <tr>
                        <th>序号</th>
                        <th>题干预览</th>
                        <th>考试局</th>
                        <th>所属学科</th>
                        <th>知识点</th>
                        <th>操作</th>
                    </tr>
                    </thead>
                    <tbody>
                    {sortedQuestions.map((q, index) => (
                        <tr key={q.id}>
                            <td>{index + 1}</td>
                            <td dangerouslySetInnerHTML={{ __html: q.questionText.substring(0, 70) + '...' }} />
                            <td>{q.subject?.examBoard?.name || 'N/A'}</td>
                            <td>{q.subject?.name || 'N/A'}</td>
                            <td>
                                {q.knowledgePoints.map(kp => (
                                    <span key={kp.id} className="admin-tag">{kp.name}</span>
                                ))}
                            </td>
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
                    {sortedQuestions.length === 0 && !loading && (
                        <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                                当前筛选条件下暂无题目。
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminQuestionBank;
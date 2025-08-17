// frontend/src/pages/admin/AddQuestionFromBankModal.jsx

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { adminGetAllQuestions } from '../../services/api';
import './Admin.css';
import './AddQuestionFromBankModal.css';

const AddQuestionFromBankModal = ({ examId, subjectId, existingQuestionIds, onClose, onAdd }) => {
    const [allQuestions, setAllQuestions] = useState([]);
    const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const location = useLocation();

    useEffect(() => {
        const fetchAllQuestions = async () => {
            if (!subjectId) {
                setError('无法确定当前试卷的学科。');
                setLoading(false);
                return;
            }
            try {
                // --- 核心修复：将 subjectId 包装成对象再传递 ---
                const response = await adminGetAllQuestions({ subjectId });

                const availableQuestions = response.data.filter(q => !existingQuestionIds.includes(q.id));
                setAllQuestions(availableQuestions);
            } catch (err) {
                setError('加载题库失败，请稍候重试。');
            } finally {
                setLoading(false);
            }
        };
        fetchAllQuestions();
    }, [subjectId, existingQuestionIds]);

    const handleToggleSelection = (questionId) => {
        setSelectedQuestionIds(prev =>
            prev.includes(questionId)
                ? prev.filter(id => id !== questionId)
                : [...prev, questionId]
        );
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedQuestionIds(filteredQuestions.map(q => q.id));
        } else {
            setSelectedQuestionIds([]);
        }
    };

    const handleSubmit = () => {
        if (selectedQuestionIds.length === 0) {
            alert('请至少选择一道题目。');
            return;
        }
        onAdd(selectedQuestionIds);
    };

    const filteredQuestions = allQuestions.filter(q =>
        q.questionText.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="admin-modal-overlay" onClick={onClose}>
            <div className="admin-modal large" onClick={(e) => e.stopPropagation()}>
                <h2>从题库添加题目</h2>

                <div className="modal-toolbar">
                    <input
                        type="text"
                        placeholder="按题干内容搜索..."
                        className="modal-search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {loading && <p>正在加载题库...</p>}
                {error && <p className="error-message">{error}</p>}

                <div className="modal-table-container">
                    <table className="admin-table">
                        <thead>
                        <tr>
                            <th>
                                <input type="checkbox" onChange={handleSelectAll} />
                            </th>
                            <th>题干预览</th>
                            <th>类型</th>
                            <th>学科</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredQuestions.map(q => (
                            <tr key={q.id}>
                                <td>
                                    <input
                                        type="checkbox"
                                        checked={selectedQuestionIds.includes(q.id)}
                                        onChange={() => handleToggleSelection(q.id)}
                                    />
                                </td>
                                <td dangerouslySetInnerHTML={{ __html: q.questionText.substring(0, 100) + '...' }} />
                                <td>{q.questionType}</td>
                                <td>{q.subject?.name || 'N/A'}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    {!loading && filteredQuestions.length === 0 && (
                        <div className="empty-state-message">
                            <p>题库中暂无该学科下的可用题目。</p>
                            <p>您可以先去题库创建新题目，然后再回来添加。</p>
                            <Link
                                to="/admin/questions/new"
                                state={{ from: location.pathname }}
                                className="admin-button primary"
                            >
                                前往创建题目
                            </Link>
                        </div>
                    )}
                </div>

                <div className="modal-actions">
                    <button type="button" className="admin-button" onClick={onClose}>取消</button>
                    <button type="button" className="admin-button primary" onClick={handleSubmit} disabled={filteredQuestions.length === 0}>
                        添加 {selectedQuestionIds.length > 0 ? `(${selectedQuestionIds.length})` : ''} 道题目
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddQuestionFromBankModal;
// frontend/src/pages/admin/AddQuestionFromBankModal.jsx

import React, { useState, useEffect } from 'react';
import { adminGetAllQuestions } from '../../services/api';
import './Admin.css';
import './AddQuestionFromBankModal.css'; // 为弹窗创建专门的样式文件

const AddQuestionFromBankModal = ({ examId, existingQuestionIds, onClose, onAdd }) => {
    const [allQuestions, setAllQuestions] = useState([]);
    const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchAllQuestions = async () => {
            try {
                const response = await adminGetAllQuestions();
                // 过滤掉当前试卷中已经存在的题目
                const availableQuestions = response.data.filter(q => !existingQuestionIds.includes(q.id));
                setAllQuestions(availableQuestions);
            } catch (err) {
                setError('加载题库失败，请稍后重试。');
            } finally {
                setLoading(false);
            }
        };
        fetchAllQuestions();
    }, [existingQuestionIds]);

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
                </div>

                <div className="modal-actions">
                    <button type="button" className="admin-button" onClick={onClose}>取消</button>
                    <button type="button" className="admin-button primary" onClick={handleSubmit}>
                        添加 {selectedQuestionIds.length > 0 ? `(${selectedQuestionIds.length})` : ''} 道题目
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddQuestionFromBankModal;
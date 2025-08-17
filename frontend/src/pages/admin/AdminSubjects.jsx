// frontend/src/pages/admin/AdminSubjects.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { adminGetAllSubjects, adminCreateSubject, adminUpdateSubject, adminDeleteSubject, adminDeleteMultipleSubjects } from '../../services/api';
import AdminWorkflowGuide from '../../components/AdminWorkflowGuide';
import './Admin.css';

const SubjectFormModal = ({ subject, examBoardId, onClose, onSave }) => {
    const [name, setName] = useState(subject?.name || '');
    const [error, setError] = useState('');
    const isEditing = Boolean(subject);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            setError('学科名称不能为空。');
            return;
        }
        try {
            await onSave({ name, examBoardId: parseInt(examBoardId) });
        } catch (err) {
            setError(err.response?.data?.error || '保存失败，请重试。');
        }
    };

    return (
        <div className="admin-modal-overlay" onClick={onClose}>
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                <h2>{isEditing ? '编辑学科' : '创建新学科'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">学科名称</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="例如: AP Computer Science A"
                            autoFocus
                        />
                    </div>
                    {error && <p className="error-message">{error}</p>}
                    <div className="modal-actions">
                        <button type="button" className="admin-button" onClick={onClose}>取消</button>
                        <button type="submit" className="admin-button primary">保存</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const AdminSubjects = () => {
    const [searchParams] = useSearchParams();
    const examBoardId = searchParams.get('examBoardId');

    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSubject, setEditingSubject] = useState(null);
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedSubjectIds, setSelectedSubjectIds] = useState([]);

    const loadSubjects = useCallback(async () => {
        if (!examBoardId) {
            setError("未指定考试局ID。");
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const response = await adminGetAllSubjects(examBoardId);
            setSubjects(response.data);
        } catch (err) {
            setError('获取学科列表失败。');
        } finally {
            setLoading(false);
        }
    }, [examBoardId]);

    useEffect(() => {
        loadSubjects();
    }, [loadSubjects]);

    const handleOpenModal = (subject = null) => {
        setEditingSubject(subject);
        setIsModalOpen(true);
    };

    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
        setEditingSubject(null);
    }, []);

    const handleSave = async (subjectData) => {
        if (editingSubject) {
            await adminUpdateSubject(editingSubject.id, subjectData);
        } else {
            await adminCreateSubject(subjectData);
        }
        handleCloseModal();
        loadSubjects();
    };

    const toggleSelectionMode = () => {
        setSelectionMode(!selectionMode);
        setSelectedSubjectIds([]);
    };

    const handleSelectSubject = (subjectId) => {
        setSelectedSubjectIds(prev =>
            prev.includes(subjectId)
                ? prev.filter(id => id !== subjectId)
                : [...prev, subjectId]
        );
    };

    // (核心修改) 简化单个删除的交互
    const handleDelete = async (subjectId) => {
        if (window.confirm('您确定要删除这个学科吗？其下的所有试卷和题目也将被一并删除。')) {
            try {
                await adminDeleteSubject(subjectId);
                alert('学科及相关内容删除成功！');
                loadSubjects();
            } catch (err) {
                alert(err.response?.data?.error || '删除失败，请重试。');
            }
        }
    };

    const handleBulkDelete = async () => {
        const message = `您确定要删除选中的 ${selectedSubjectIds.length} 个学科吗？\n\n这将永久删除这些学科及其下的所有试卷和题目！此操作不可撤销。`;

        if (window.confirm(message)) {
            try {
                await adminDeleteMultipleSubjects(selectedSubjectIds);
                alert('批量删除成功！');
                loadSubjects();
                setSelectionMode(false);
                setSelectedSubjectIds([]);
            } catch (err) {
                alert(err.response?.data?.error || '批量删除失败，请重试。');
            }
        }
    };

    if (loading) return <div className="admin-container"><h1>正在加载...</h1></div>;
    if (error) return <div className="admin-container"><h1 className="error-message">{error}</h1></div>;

    return (
        <>
            <div className="admin-container">
                <AdminWorkflowGuide activeStepId={1.2} />
                <header className="admin-header">
                    <h1>1B. 请选择一个学科</h1>
                    <div className="header-actions">
                        {selectionMode ? (
                            <>
                                <button onClick={handleBulkDelete} className="admin-button danger" disabled={selectedSubjectIds.length === 0}>
                                    删除选中 ({selectedSubjectIds.length})
                                </button>
                                <button onClick={toggleSelectionMode} className="admin-button">取消</button>
                            </>
                        ) : (
                            <>
                                <button onClick={() => handleOpenModal()} className="admin-button primary">创建新学科</button>
                                <button onClick={toggleSelectionMode} className="admin-button">批量管理</button>
                            </>
                        )}
                    </div>
                </header>
                <p className="admin-breadcrumb">
                    <Link to="/admin">仪表盘</Link> &gt;
                    <Link to="/admin/examboards">考试局</Link> &gt; 学科
                </p>

                <div className="dashboard-grid">
                    {subjects.map(subject => (
                        <div key={subject.id} className={`dashboard-card with-actions ${selectedSubjectIds.includes(subject.id) ? 'selected' : ''}`}>
                            {selectionMode && (
                                <input
                                    type="checkbox"
                                    className="card-checkbox"
                                    checked={selectedSubjectIds.includes(subject.id)}
                                    onChange={() => handleSelectSubject(subject.id)}
                                />
                            )}
                            <Link to={`/admin/exams?subjectId=${subject.id}`} className="card-link-area">
                                <h2>{subject.name}</h2>
                                <p>点击进入，管理该学科下的所有试卷。</p>
                            </Link>
                            {!selectionMode && (
                                <div className="card-actions">
                                    <button onClick={() => handleOpenModal(subject)} className="admin-button">编辑</button>
                                    <button onClick={() => handleDelete(subject.id)} className="admin-button danger">删除</button>
                                </div>
                            )}
                        </div>
                    ))}
                    {subjects.length === 0 && <p>该考试局下暂无学科，请先创建一个。</p>}
                </div>
            </div>

            {isModalOpen && (
                <SubjectFormModal
                    subject={editingSubject}
                    examBoardId={examBoardId}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                />
            )}
        </>
    );
};

export default AdminSubjects;
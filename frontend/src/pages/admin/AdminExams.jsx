// frontend/src/pages/admin/AdminExams.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { adminGetAllExams, adminCreateExam, adminUpdateExam, adminDeleteMultipleExams, adminGetSubjectById } from '../../services/api';
import AdminWorkflowGuide from '../../components/AdminWorkflowGuide'; // 导入新组件
import './Admin.css';

const ExamFormModal = ({ exam, subjectId, onClose, onSave }) => {
    const isEditing = Boolean(exam);
    const [title, setTitle] = useState(exam?.title || '');
    const [durationMinutes, setDurationMinutes] = useState(exam?.durationMinutes || 90);
    const [examType, setExamType] = useState(exam?.examType || 'PRACTICE');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim() || !durationMinutes) {
            setError('所有字段都不能为空。');
            return;
        }
        try {
            const examData = {
                title,
                durationMinutes: parseInt(durationMinutes),
                examType,
                subjectId: parseInt(subjectId)
            };
            await onSave(examData);
        } catch (err) {
            setError(err.response?.data?.error || '保存失败，请重试。');
        }
    };

    return (
        <div className="admin-modal-overlay" onClick={onClose}>
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                <h2>{isEditing ? '编辑试卷' : '创建新试卷'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="title">试卷标题</label>
                        <input
                            type="text"
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="例如: 第一单元 基础语法练习"
                            autoFocus
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="durationMinutes">考试时长 (分钟)</label>
                        <input
                            type="number"
                            id="durationMinutes"
                            value={durationMinutes}
                            onChange={(e) => setDurationMinutes(e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="examType">试卷类型</label>
                        <select
                            id="examType"
                            value={examType}
                            onChange={(e) => setExamType(e.target.value)}
                        >
                            <option value="PRACTICE">单元练习</option>
                            <option value="MOCK_EXAM">模拟考试</option>
                        </select>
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

const AdminExams = () => {
    const [searchParams] = useSearchParams();
    const subjectId = searchParams.get('subjectId');

    const [exams, setExams] = useState([]);
    const [subject, setSubject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingExam, setEditingExam] = useState(null);
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedExamIds, setSelectedExamIds] = useState([]);

    const loadData = useCallback(async () => {
        if (!subjectId) {
            setError("未指定学科ID。");
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const [subjectResponse, examsResponse] = await Promise.all([
                adminGetSubjectById(subjectId),
                adminGetAllExams(subjectId)
            ]);
            setSubject(subjectResponse.data);
            setExams(examsResponse.data);
        } catch (err) {
            setError('获取页面数据失败。');
        } finally {
            setLoading(false);
        }
    }, [subjectId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleOpenModal = (exam = null) => {
        setEditingExam(exam);
        setIsModalOpen(true);
    };

    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
        setEditingExam(null);
    }, []);

    const handleSave = async (examData) => {
        if (editingExam) {
            await adminUpdateExam(editingExam.id, examData);
        } else {
            await adminCreateExam(examData);
        }
        handleCloseModal();
        loadData();
    };

    const handleDelete = async (examId) => {
        if (window.confirm('您确定要删除这份试卷吗？此操作将自动移除试卷中的所有题目关联。')) {
            try {
                await adminDeleteExam(examId);
                alert('删除成功！');
                loadData();
            } catch (err) {
                alert(err.response?.data?.error || '删除失败，请重试。');
            }
        }
    };

    const toggleSelectionMode = () => {
        setSelectionMode(!selectionMode);
        setSelectedExamIds([]);
    };

    const handleSelectExam = (examId) => {
        setSelectedExamIds(prev =>
            prev.includes(examId)
                ? prev.filter(id => id !== examId)
                : [...prev, examId]
        );
    };

    const handleBulkDelete = async () => {
        const message = `您确定要删除选中的 ${selectedExamIds.length} 份试卷吗？此操作不可撤销。`;
        if (window.confirm(message)) {
            try {
                await adminDeleteMultipleExams(selectedExamIds);
                alert('批量删除成功！');
                loadData();
                setSelectionMode(false);
                setSelectedExamIds([]);
            } catch (err) {
                alert(err.response?.data?.error || '批量删除失败，请重试。');
            }
        }
    };


    const practiceExams = exams.filter(e => e.examType === 'PRACTICE');
    const mockExams = exams.filter(e => e.examType === 'MOCK_EXAM');

    if (loading || !subject) return <div className="admin-container"><h1>正在加载...</h1></div>;
    if (error) return <div className="admin-container"><h1 className="error-message">{error}</h1></div>;

    const formatDate = (dateString) => new Date(dateString).toLocaleDateString();

    const renderExamCard = (exam) => (
        <div key={exam.id} className={`dashboard-card with-actions ${selectedExamIds.includes(exam.id) ? 'selected' : ''}`}>
            {selectionMode && (
                <input
                    type="checkbox"
                    className="card-checkbox"
                    checked={selectedExamIds.includes(exam.id)}
                    onChange={() => handleSelectExam(exam.id)}
                />
            )}
            <Link to={`/admin/exams/${exam.id}/questions`} className="card-link-area">
                <h2>{exam.title}</h2>
                <p>时长: {exam.durationMinutes} 分钟</p>
                <div className="card-meta">
                    <span>创建者: {exam.createdBy.name}</span>
                    <span>{formatDate(exam.createdAt)}</span>
                </div>
            </Link>
            {!selectionMode && (
                <div className="card-actions">
                    <button onClick={() => handleOpenModal(exam)} className="admin-button">编辑</button>
                    <button onClick={() => handleDelete(exam.id)} className="admin-button danger">删除</button>
                </div>
            )}
        </div>
    );

    return (
        <>
            <div className="admin-container">
                <AdminWorkflowGuide activeStepId={1.3} />
                <header className="admin-header">
                    <h1>1C. 管理试卷 - {subject.name}</h1>
                    <div className="header-actions">
                        {selectionMode ? (
                            <>
                                <button onClick={handleBulkDelete} className="admin-button danger" disabled={selectedExamIds.length === 0}>
                                    删除选中 ({selectedExamIds.length})
                                </button>
                                <button onClick={toggleSelectionMode} className="admin-button">取消</button>
                            </>
                        ) : (
                            <>
                                <button onClick={() => handleOpenModal()} className="admin-button primary">创建新试卷</button>
                                <button onClick={toggleSelectionMode} className="admin-button">批量管理</button>
                            </>
                        )}
                    </div>
                </header>
                <p className="admin-breadcrumb">
                    <Link to="/admin">仪表盘</Link> &gt;
                    <Link to="/admin/examboards">考试局</Link> &gt;
                    <Link to={`/admin/subjects?examBoardId=${subject.examBoardId}`}>学科</Link> &gt; 试卷
                </p>

                <div className="admin-section">
                    <h2>单元练习</h2>
                    <div className="dashboard-grid">
                        {practiceExams.map(renderExamCard)}
                        {practiceExams.length === 0 && <p>该学科下暂无单元练习。</p>}
                    </div>
                </div>

                <div className="admin-section">
                    <h2>模拟考试</h2>
                    <div className="dashboard-grid">
                        {mockExams.map(renderExamCard)}
                        {mockExams.length === 0 && <p>该学科下暂无模拟考试。</p>}
                    </div>
                </div>
            </div>
            {isModalOpen && (
                <ExamFormModal
                    exam={editingExam}
                    subjectId={subjectId}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                />
            )}
        </>
    );
};
export default AdminExams;
// frontend/src/pages/admin/AdminExamBoards.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminGetAllExamBoards, adminCreateExamBoard, adminUpdateExamBoard, adminDeleteMultipleExamBoards } from '../../services/api';
import AdminWorkflowGuide from '../../components/AdminWorkflowGuide'; // 导入新组件
import './Admin.css';

const ExamBoardFormModal = ({ board, onClose, onSave }) => {
    const [name, setName] = useState(board?.name || '');
    const [error, setError] = useState('');
    const isEditing = Boolean(board);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            setError('考试局名称不能为空。');
            return;
        }
        try {
            await onSave({ name });
        } catch (err) {
            setError(err.response?.data?.error || '保存失败，请重试。');
        }
    };

    return (
        <div className="admin-modal-overlay" onClick={onClose}>
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                <h2>{isEditing ? '编辑考试局' : '创建新考试局'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">考试局名称</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="例如: AP"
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


const AdminExamBoards = () => {
    const [examBoards, setExamBoards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBoard, setEditingBoard] = useState(null);
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedBoardIds, setSelectedBoardIds] = useState([]);


    const loadExamBoards = useCallback(async () => {
        try {
            setLoading(true);
            const response = await adminGetAllExamBoards();
            setExamBoards(response.data);
        } catch (err) {
            setError('获取考试局列表失败。');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadExamBoards();
    }, [loadExamBoards]);

    const handleOpenModal = (board = null) => {
        setEditingBoard(board);
        setIsModalOpen(true);
    };

    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
        setEditingBoard(null);
    }, []);

    const handleSave = async (boardData) => {
        if (editingBoard) {
            await adminUpdateExamBoard(editingBoard.id, boardData);
        } else {
            await adminCreateExamBoard(boardData);
        }
        handleCloseModal();
        loadExamBoards();
    };

    const toggleSelectionMode = () => {
        setSelectionMode(!selectionMode);
        setSelectedBoardIds([]);
    };

    const handleSelectBoard = (boardId) => {
        setSelectedBoardIds(prev =>
            prev.includes(boardId)
                ? prev.filter(id => id !== boardId)
                : [...prev, boardId]
        );
    };

    const handleBulkDelete = async () => {
        const message = `您确定要删除选中的 ${selectedBoardIds.length} 个考试局吗？\n\n这将永久删除这些考试局及其下的所有内容！此操作不可撤销。`;

        if (window.confirm(message)) {
            try {
                await adminDeleteMultipleExamBoards(selectedBoardIds);
                alert('批量删除成功！');
                loadExamBoards();
                setSelectionMode(false);
                setSelectedBoardIds([]);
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
                <AdminWorkflowGuide activeStepId={1.1} />
                <header className="admin-header">
                    <h1>1A. 请选择一个考试局</h1>
                    <div className="header-actions">
                        {selectionMode ? (
                            <>
                                <button onClick={handleBulkDelete} className="admin-button danger" disabled={selectedBoardIds.length === 0}>
                                    删除选中 ({selectedBoardIds.length})
                                </button>
                                <button onClick={toggleSelectionMode} className="admin-button">取消</button>
                            </>
                        ) : (
                            <>
                                <button onClick={() => handleOpenModal()} className="admin-button primary">创建新考试局</button>
                                <button onClick={toggleSelectionMode} className="admin-button">批量管理</button>
                            </>
                        )}
                    </div>
                </header>
                <p className="admin-breadcrumb"><Link to="/admin">仪表盘</Link> &gt; 考试局</p>

                <div className="dashboard-grid">
                    {examBoards.map(board => (
                        <div key={board.id} className={`dashboard-card with-actions ${selectedBoardIds.includes(board.id) ? 'selected' : ''}`}>
                            {selectionMode && (
                                <input
                                    type="checkbox"
                                    className="card-checkbox"
                                    checked={selectedBoardIds.includes(board.id)}
                                    onChange={() => handleSelectBoard(board.id)}
                                />
                            )}
                            <Link to={`/admin/subjects?examBoardId=${board.id}`} className="card-link-area">
                                <h2>{board.name}</h2>
                                <p>点击进入，管理该考试局下的所有学科和试卷。</p>
                            </Link>
                            {!selectionMode && (
                                <div className="card-actions">
                                    <button onClick={() => handleOpenModal(board)} className="admin-button">编辑</button>
                                    <button onClick={() => {
                                        const confirm = prompt(`此操作将级联删除 "${board.name}" 及其所有内容，请输入 "${board.name}" 确认。`);
                                        if (confirm === board.name) {
                                            adminDeleteExamBoard(board.id, true).then(loadExamBoards).catch(err => alert(err.response?.data?.error));
                                        }
                                    }} className="admin-button danger">删除</button>
                                </div>
                            )}
                        </div>
                    ))}
                    {examBoards.length === 0 && <p>暂无考试局，请先创建一个。</p>}
                </div>
            </div>

            {isModalOpen && (
                <ExamBoardFormModal
                    board={editingBoard}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                />
            )}
        </>
    );
};

export default AdminExamBoards;
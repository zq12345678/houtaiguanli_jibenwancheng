// frontend/src/pages/admin/AdminKnowledgePoints.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getAllKnowledgePoints, createKnowledgePoint, updateKnowledgePoint, deleteKnowledgePoint, adminGetAllSubjects } from '../../services/api';
import './Admin.css';

const PointFormModal = ({ point, subjects, onClose, onSave }) => {
    const [name, setName] = useState(point?.name || '');
    const [subjectId, setSubjectId] = useState(point?.subjectId || '');
    const [error, setError] = useState('');
    const isEditing = Boolean(point);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim() || !subjectId) {
            setError('知识点名称和所属学科都不能为空。');
            return;
        }
        try {
            const pointData = { name, subjectId: parseInt(subjectId) };
            await onSave(pointData);
        } catch (err) {
            setError('保存失败，请重试。');
        }
    };

    return (
        <div className="admin-modal-overlay" onClick={onClose}>
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                <h2>{isEditing ? '编辑知识点' : '创建新知识点'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">知识点名称</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="例如: Java Loops"
                            autoFocus
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="subjectId">所属学科</label>
                        <select id="subjectId" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} required>
                            <option value="">-- 请选择 --</option>
                            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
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


const AdminKnowledgePoints = () => {
    const [points, setPoints] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPoint, setEditingPoint] = useState(null);

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            const [pointsResponse, subjectsResponse] = await Promise.all([
                getAllKnowledgePoints(),
                adminGetAllSubjects()
            ]);

            // --- 核心修改：前端排序 ---
            const sortedPoints = pointsResponse.data.sort((a, b) => {
                const subjectA = a.subject?.name || '';
                const subjectB = b.subject?.name || '';
                // 首先按学科名称排序
                if (subjectA.localeCompare(subjectB) !== 0) {
                    return subjectA.localeCompare(subjectB);
                }
                // 如果学科相同，按知识点名称排序
                return a.name.localeCompare(b.name);
            });

            setPoints(sortedPoints);
            setSubjects(subjectsResponse.data);
        } catch (err) {
            setError('获取页面数据失败，请检查后端服务是否运行。');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleOpenModal = (point = null) => {
        setEditingPoint(point);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingPoint(null);
    };

    const handleSave = async (pointData) => {
        if (editingPoint) {
            await updateKnowledgePoint(editingPoint.id, pointData);
        } else {
            await createKnowledgePoint(pointData);
        }
        handleCloseModal();
        loadData();
    };

    const handleDelete = async (pointId) => {
        if (window.confirm('您确定要删除这个知识点吗？')) {
            try {
                await deleteKnowledgePoint(pointId);
                loadData();
            } catch (err) {
                alert('删除失败！');
            }
        }
    };

    if (loading) {
        return <div className="admin-container"><h1>正在加载...</h1></div>;
    }

    if (error) {
        return <div className="admin-container"><h1 className="error-message">{error}</h1></div>;
    }

    return (
        <>
            <div className="admin-container">
                <header className="admin-header">
                    <h1>知识点管理</h1>
                    <button onClick={() => handleOpenModal()} className="admin-button primary">创建新知识点</button>
                </header>
                <p className="admin-breadcrumb"><Link to="/admin">仪表盘</Link> &gt; 知识点管理</p>
                <div className="admin-table-container">
                    <table className="admin-table">
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>名称</th>
                            {/* --- 核心修改：新增列 --- */}
                            <th>所属学科</th>
                            <th>操作</th>
                        </tr>
                        </thead>
                        <tbody>
                        {points.map(point => (
                            <tr key={point.id}>
                                <td>{point.id}</td>
                                <td>{point.name}</td>
                                {/* --- 核心修改：显示学科名称 --- */}
                                <td>{point.subject?.name || 'N/A'}</td>
                                <td>
                                    <button onClick={() => handleOpenModal(point)} className="admin-button">编辑</button>
                                    <button onClick={() => handleDelete(point.id)} className="admin-button danger">删除</button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {isModalOpen && (
                <PointFormModal
                    point={editingPoint}
                    subjects={subjects}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                />
            )}
        </>
    );
};

export default AdminKnowledgePoints;
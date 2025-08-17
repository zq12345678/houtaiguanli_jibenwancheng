// frontend/src/pages/admin/AdminDashboard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import './Admin.css';

const AdminDashboard = () => {
    return (
        <div className="admin-container">
            <header className="admin-header">
                <h1>管理员仪表盘</h1>
            </header>

            <div className="admin-welcome-guide">
                <p>欢迎使用在线考试管理系统！我们推荐您通过下方的“核心流程”来开始您的工作。</p>
            </div>

            <div className="workflow-section">
                <h2>核心流程</h2>
                <div className="dashboard-grid">
                    <Link to="/admin/examboards" className="dashboard-card primary-workflow">
                        <h2>考试流程管理 (从创建到组卷)</h2>
                        <ul className="workflow-steps">
                            <li><strong>1. 考试框架设置：</strong>在此创建考试局、学科和具体的试卷。</li>
                            <li><strong>2. 考试内容管理：</strong>随时前往下方的资源库，或在组卷时直接创建题目，并最终完成组卷。</li>
                        </ul>
                    </Link>
                </div>
            </div>

            <div className="workflow-section">
                <h2>资源库管理</h2>
                <p className="section-description">
                    这里是构成考试的“原材料”仓库，您可以随时对它们进行维护。
                </p>
                <div className="dashboard-grid">
                    <Link to="/admin/questions" className="dashboard-card">
                        <h2>题库管理</h2>
                        <p>创建、编辑和管理系统中的所有题目。</p>
                    </Link>
                    <Link to="/admin/knowledge-points" className="dashboard-card">
                        <h2>知识点管理</h2>
                        <p>创建、编辑和删除系统中的所有知识点标签。</p>
                    </Link>
                    <div className="dashboard-card disabled">
                        <h2>用户管理</h2>
                        <p>管理学生和管理员账户 (待开发)。</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
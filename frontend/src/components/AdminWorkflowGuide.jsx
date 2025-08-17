// frontend/src/components/AdminWorkflowGuide.jsx
import React from 'react';
import './AdminWorkflowGuide.css';

// 定义所有步骤
const setupSteps = [
    { id: 1.1, title: '创建考试局' },
    { id: 1.2, title: '创建学科' },
    { id: 1.3, title: '创建试卷' },
];

const contentSteps = [
    { id: 2.1, title: '准备题库内容' },
    { id: 2.2, title: '完成最终组卷' },
];

const AdminWorkflowGuide = ({ activeStepId }) => {
    return (
        <div className="workflow-guide-container">
            {/* 阶段一：框架设置 */}
            <div className="workflow-stage">
                <div className="stage-header">阶段一：考试框架设置</div>
                <div className="steps-wrapper">
                    {setupSteps.map((step, index) => (
                        <React.Fragment key={step.id}>
                            <div className={`workflow-step ${activeStepId === step.id ? 'active' : ''}`}>
                                <div className="step-number">{`1.${String.fromCharCode(65 + index)}`}</div>
                                <div className="step-details">
                                    <div className="step-title">{step.title}</div>
                                </div>
                            </div>
                            {index < setupSteps.length - 1 && <div className="step-connector"></div>}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* 阶段二：内容管理 */}
            <div className="workflow-stage">
                <div className="stage-header">阶段二：考试内容管理</div>
                <div className="steps-wrapper">
                    {contentSteps.map((step, index) => (
                        <React.Fragment key={step.id}>
                            <div className={`workflow-step ${activeStepId === step.id ? 'active' : ''}`}>
                                <div className="step-number">{`2.${String.fromCharCode(65 + index)}`}</div>
                                <div className="step-details">
                                    <div className="step-title">{step.title}</div>
                                </div>
                            </div>
                            {index < contentSteps.length - 1 && <div className="step-connector"></div>}
                        </React.Fragment>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AdminWorkflowGuide;
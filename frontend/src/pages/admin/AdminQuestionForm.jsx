// frontend/src/pages/admin/AdminQuestionForm.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { adminGetAllSubjects, adminCreateQuestion, adminGetQuestionById, adminUpdateQuestion, getAllKnowledgePoints, createKnowledgePoint } from '../../services/api';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import AdminWorkflowGuide from '../../components/AdminWorkflowGuide'; // 导入新组件
import './Admin.css';
import './AdminQuestionForm.css';
import './AdminKnowledgePointSelector.css';

const AdminQuestionForm = () => {
    const { questionId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const isEditing = Boolean(questionId);
    const fromPath = location.state?.from || '/admin/questions';

    const [formData, setFormData] = useState({
        subjectId: '',
        questionText: '',
        stimulusText: '',
        questionType: 'MULTIPLE_CHOICE',
        layoutType: 'STACKED',
        explanation: '',
        isRealExam: false,
        realExamYear: '',
        realExamMonth: '',
        options: [
            { text: '', isCorrect: false },
            { text: '', isCorrect: false }
        ],
        knowledgePointIds: []
    });

    const [subjects, setSubjects] = useState([]);
    const [allKnowledgePoints, setAllKnowledgePoints] = useState([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [formSubmitting, setFormSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [newKnowledgePointName, setNewKnowledgePointName] = useState('');
    const [creatingNewKnowledgePoint, setCreatingNewKnowledgePoint] = useState(false);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                setPageLoading(true);
                setError(null);

                const subjectsPromise = adminGetAllSubjects();
                const knowledgePointsPromise = getAllKnowledgePoints();

                if (isEditing) {
                    const questionPromise = adminGetQuestionById(questionId);
                    const [subjectsResponse, knowledgePointsResponse, questionResponse] = await Promise.all([subjectsPromise, knowledgePointsPromise, questionPromise]);

                    const sortedSubjects = subjectsResponse.data.sort((a, b) => (a.examBoard?.name || '').localeCompare(b.examBoard?.name || '') || a.name.localeCompare(b.name));
                    setSubjects(sortedSubjects);
                    setAllKnowledgePoints(knowledgePointsResponse.data);

                    const questionData = questionResponse.data;
                    setFormData({
                        subjectId: questionData.subjectId,
                        questionText: questionData.questionText,
                        stimulusText: questionData.stimulusText || '',
                        questionType: questionData.questionType,
                        layoutType: questionData.layoutType,
                        explanation: questionData.explanation || '',
                        isRealExam: questionData.isRealExam,
                        realExamYear: questionData.realExamYear || '',
                        realExamMonth: questionData.realExamMonth || '',
                        options: questionData.multipleChoiceOptions.length > 0 ? questionData.multipleChoiceOptions : [{ text: '', isCorrect: false }],
                        knowledgePointIds: questionData.knowledgePoints.map(kp => kp.id)
                    });

                } else {
                    const [subjectsResponse, knowledgePointsResponse] = await Promise.all([subjectsPromise, knowledgePointsPromise]);
                    const sortedSubjects = subjectsResponse.data.sort((a, b) => (a.examBoard?.name || '').localeCompare(b.examBoard?.name || '') || a.name.localeCompare(b.name));
                    setSubjects(sortedSubjects);
                    setAllKnowledgePoints(knowledgePointsResponse.data);
                }

            } catch (err) {
                setError('加载页面基础数据失败，请稍后重试。');
                console.error(err);
            } finally {
                setPageLoading(false);
            }
        };
        loadInitialData();
    }, [questionId, isEditing]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (name === 'isRealExam') {
            setFormData(prev => ({ ...prev, isRealExam: value === 'true' }));
        } else if (name === 'subjectId') {
            setFormData(prev => ({ ...prev, subjectId: value, knowledgePointIds: [] }));
        } else {
            setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
        }
    };

    const handleQuillChange = (content, fieldName) => {
        setFormData(prev => ({ ...prev, [fieldName]: content }));
    };

    const handleOptionChange = (index, field, value) => {
        const newOptions = formData.options.map((opt, i) => i === index ? { ...opt, [field]: value } : opt);
        if (field === 'isCorrect') {
            newOptions.forEach((option, i) => { option.isCorrect = (i === index); });
        }
        setFormData(prev => ({ ...prev, options: newOptions }));
    };

    const addOption = () => {
        setFormData(prev => ({ ...prev, options: [...prev.options, { text: '', isCorrect: false }] }));
    };

    const removeOption = (index) => {
        if (formData.options.length <= 2) return;
        setFormData(prev => ({ ...prev, options: prev.options.filter((_, i) => i !== index) }));
    };

    const handleKnowledgePointToggle = (pointId) => {
        setFormData(prev => ({
            ...prev,
            knowledgePointIds: prev.knowledgePointIds.includes(pointId)
                ? prev.knowledgePointIds.filter(id => id !== pointId)
                : [...prev.knowledgePointIds, pointId],
        }));
    };

    const handleNewKnowledgePointChange = (e) => {
        setNewKnowledgePointName(e.target.value);
    };

    const handleCreateNewKnowledgePoint = async () => {
        if (!newKnowledgePointName.trim() || !formData.subjectId) {
            setError('请填写知识点名称并选择所属学科。');
            return;
        }
        setCreatingNewKnowledgePoint(true);
        try {
            const response = await createKnowledgePoint({ name: newKnowledgePointName, subjectId: parseInt(formData.subjectId) });
            const newPoint = response.data;
            setAllKnowledgePoints(prev => [...prev, newPoint]);
            setFormData(prev => ({ ...prev, knowledgePointIds: [...prev.knowledgePointIds, newPoint.id] }));
            setNewKnowledgePointName('');
            setError(null);
        } catch (err) {
            setError('创建知识点失败，请重试。');
            console.error(err);
        } finally {
            setCreatingNewKnowledgePoint(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (formData.questionType === 'MULTIPLE_CHOICE' && !formData.options.some(opt => opt.isCorrect)) {
            setError('错误：请为选择题勾选一个正确答案。');
            return;
        }
        if (formData.questionType === 'MULTIPLE_CHOICE' && formData.options.some(opt => !opt.text || opt.text === '<p><br></p>')) {
            setError('错误：所有选项内容都不能为空。');
            return;
        }

        setFormSubmitting(true);
        try {
            const questionData = {
                subjectId: parseInt(formData.subjectId),
                questionText: formData.questionText,
                stimulusText: formData.stimulusText || null,
                questionType: formData.questionType,
                layoutType: formData.layoutType,
                explanation: formData.explanation || null,
                isRealExam: formData.isRealExam,
                realExamYear: formData.isRealExam && formData.realExamYear ? parseInt(formData.realExamYear) : null,
                realExamMonth: formData.isRealExam && formData.realExamMonth ? parseInt(formData.realExamMonth) : null,
                options: formData.questionType === 'MULTIPLE_CHOICE' ? formData.options : [],
                knowledgePointIds: formData.knowledgePointIds.map(id => parseInt(id)),
            };

            if (isEditing) {
                await adminUpdateQuestion(questionId, questionData);
                alert('题目更新成功！');
            } else {
                await adminCreateQuestion(questionData);
                alert('题目创建成功！');
            }
            navigate(fromPath);

        } catch (err) {
            setError(err.response?.data?.error || `${isEditing ? '更新' : '创建'}题目失败，请检查所有必填项。`);
        } finally {
            setFormSubmitting(false);
        }
    };

    const filteredKnowledgePoints = allKnowledgePoints.filter(kp => kp.subjectId === parseInt(formData.subjectId));

    if (pageLoading) {
        return <div className="admin-container"><h1>正在加载...</h1></div>;
    }

    return (
        <div className="admin-container">
            <AdminWorkflowGuide activeStepId={2.1} />
            <header className="admin-header">
                <h1>{isEditing ? '编辑题目' : '创建新题目'}</h1>
            </header>
            <p className="admin-breadcrumb">
                <Link to="/admin">仪表盘</Link> &gt;
                <Link to="/admin/questions">题库管理</Link> &gt;
                {isEditing ? ' 编辑题目' : ' 创建新题目'}
            </p>

            <form onSubmit={handleSubmit} className="admin-form">
                <div className="form-section">
                    <div className="form-group">
                        <label htmlFor="subjectId">所属学科 *</label>
                        <select id="subjectId" name="subjectId" value={formData.subjectId} onChange={handleChange} required>
                            <option value="">-- 请选择学科 --</option>
                            {subjects.map(subject => (
                                <option key={subject.id} value={subject.id}>{subject.examBoard?.name} - {subject.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>题干内容 *</label>
                        <ReactQuill theme="snow" value={formData.questionText} onChange={(content) => handleQuillChange(content, 'questionText')} />
                    </div>

                    <div className="form-group">
                        <label>附加材料 (可选)</label>
                        <ReactQuill theme="snow" value={formData.stimulusText} onChange={(content) => handleQuillChange(content, 'stimulusText')} />
                    </div>
                </div>

                <div className="form-section">
                    <div className="form-grid">
                        <div className="form-group">
                            <label htmlFor="questionType">题目类型 *</label>
                            <select id="questionType" name="questionType" value={formData.questionType} onChange={handleChange} required>
                                <option value="MULTIPLE_CHOICE">单项选择题</option>
                                <option value="FREE_RESPONSE">简答题</option>
                                <option value="PROGRAMMING">编程题</option>
                                <option value="MATCHING">匹配题</option>
                                <option value="DIAGRAM">图表题</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor="layoutType">布局方式 *</label>
                            <select id="layoutType" name="layoutType" value={formData.layoutType} onChange={handleChange}>
                                <option value="STACKED">堆叠式 (材料在上，题目在下)</option>
                                <option value="SPLIT">分栏式 (材料在左，题目在右)</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-group">
                        <label htmlFor="knowledgePointIds" className="form-label-bold">知识点 (可选)</label>
                        {formData.subjectId ? (
                            <div className="knowledge-point-selector">
                                {filteredKnowledgePoints.map(kp => (
                                    <button
                                        key={kp.id}
                                        type="button"
                                        className={`knowledge-point-tag ${formData.knowledgePointIds.includes(kp.id) ? 'selected' : ''}`}
                                        onClick={() => handleKnowledgePointToggle(kp.id)}
                                    >
                                        {kp.name}
                                    </button>
                                ))}
                                <div className="new-knowledge-point-input-group">
                                    <input
                                        type="text"
                                        placeholder="输入新知识点并创建"
                                        value={newKnowledgePointName}
                                        onChange={handleNewKnowledgePointChange}
                                    />
                                    <button
                                        type="button"
                                        onClick={handleCreateNewKnowledgePoint}
                                        disabled={creatingNewKnowledgePoint || !newKnowledgePointName.trim()}
                                        className="admin-button primary"
                                    >
                                        {creatingNewKnowledgePoint ? '创建中...' : '+ 创建'}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <p className="info-text">请先选择所属学科以加载知识点。</p>
                        )}
                    </div>
                </div>

                <div className="form-section">
                    <div className="form-group">
                        <label>是否为真题 *</label>
                        <div className="radio-group">
                            <div className="radio-option">
                                <input type="radio" id="isRealExam_false" name="isRealExam" value="false" checked={!formData.isRealExam} onChange={handleChange} />
                                <label htmlFor="isRealExam_false">这不是一道真题</label>
                            </div>
                            <div className="radio-option">
                                <input type="radio" id="isRealExam_true" name="isRealExam" value="true" checked={formData.isRealExam} onChange={handleChange} />
                                <label htmlFor="isRealExam_true">这是一道真题</label>
                            </div>
                        </div>
                    </div>

                    {formData.isRealExam && (
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="realExamYear">年份</label>
                                <input type="number" id="realExamYear" name="realExamYear" value={formData.realExamYear} onChange={handleChange} placeholder="例如: 2023" min="1990" max="2100" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="realExamMonth">月份</label>
                                <input type="number" id="realExamMonth" name="realExamMonth" value={formData.realExamMonth} onChange={handleChange} placeholder="例如: 5" min="1" max="12" />
                            </div>
                        </div>
                    )}
                </div>

                <div className="form-section">
                    {formData.questionType === 'MULTIPLE_CHOICE' && (
                        <div className="form-group">
                            <label className="form-label-bold">选项 (请勾选一个作为正确答案) *</label>
                            <div className="options-container">
                                {formData.options.map((option, index) => (
                                    <div key={option.id || index} className="option-item-editor">
                                        <input type="radio" name="correct-option" checked={option.isCorrect} onChange={(e) => handleOptionChange(index, 'isCorrect', e.target.checked)} className="option-radio" />
                                        <label className="option-label">{String.fromCharCode(65 + index)}:</label>
                                        <div className="option-input-quill-wrapper">
                                            <ReactQuill theme="snow" value={option.text} onChange={(content) => handleOptionChange(index, 'text', content)} className="option-input-quill" />
                                        </div>
                                        <button type="button" onClick={() => removeOption(index)} className="admin-button danger-icon" disabled={formData.options.length <= 2}>&times;</button>
                                    </div>
                                ))}
                            </div>
                            <button type="button" onClick={addOption} className="admin-button add-option-button">+ 添加选项</button>
                        </div>
                    )}
                    <div className="form-group">
                        <label>答案解析 (可选)</label>
                        <ReactQuill theme="snow" value={formData.explanation} onChange={(content) => handleQuillChange(content, 'explanation')} />
                    </div>
                </div>

                {error && <p className="error-message">{error}</p>}
                <div className="form-actions">
                    <button type="button" className="admin-button" onClick={() => navigate(fromPath)}>取消</button>
                    <button type="submit" className="admin-button primary" disabled={formSubmitting}>{formSubmitting ? '保存中...' : '保存题目'}</button>
                </div>
            </form>
        </div>
    );
};

export default AdminQuestionForm;
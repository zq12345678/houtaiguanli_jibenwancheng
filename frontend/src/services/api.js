// frontend/src/services/api.js (稳定版)
import axios from 'axios';

const apiClient = axios.create({
    baseURL: 'http://localhost:3001/api',
});

apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// --- Public & Student Services ---
export const fetchAllExams = () => apiClient.get('/exams');
export const fetchExamById = (examId) => apiClient.get(`/exams/${examId}`);
export const submitExamAnswers = (examId, answers) => apiClient.post('/submissions', { examId, answers });

// --- Auth Services ---
export const registerUser = (userData) => apiClient.post('/auth/register', userData);
export const loginUser = (credentials) => apiClient.post('/auth/login', credentials);

// --- Admin Services ---
export const adminCreateExamBoard = (examBoardData) => apiClient.post('/admin/examboards', examBoardData);
export const adminGetAllExamBoards = () => apiClient.get('/admin/examboards');
export const adminCreateSubject = (subjectData) => apiClient.post('/admin/subjects', subjectData);
export const adminCreateExam = (examData) => apiClient.post('/admin/exams', examData);

export const adminGetAllSubjects = (examBoardId) => {
    return apiClient.get('/admin/subjects', { params: { examBoardId } });
};
export const adminGetAllExams = (subjectId) => {
    return apiClient.get('/admin/exams', { params: { subjectId } });
};

// --- Admin Question Bank APIs ---
export const adminGetAllQuestions = (subjectId) => apiClient.get('/admin/questions', { params: { subjectId } });
export const adminGetQuestionById = (questionId) => apiClient.get(`/admin/questions/${questionId}`);
export const adminCreateQuestion = (questionData) => apiClient.post('/admin/questions', questionData);
export const adminUpdateQuestion = (questionId, questionData) => apiClient.put(`/admin/questions/${questionId}`, questionData);
export const adminDeleteQuestion = (questionId) => apiClient.delete(`/admin/questions/${questionId}`);

// --- Admin Knowledge Point APIs ---
export const getAllKnowledgePoints = () => apiClient.get('/admin/knowledge-points');
export const createKnowledgePoint = (pointData) => apiClient.post('/admin/knowledge-points', pointData);
export const updateKnowledgePoint = (pointId, pointData) => apiClient.put(`/admin/knowledge-points/${pointId}`, pointData);
export const deleteKnowledgePoint = (pointId) => apiClient.delete(`/admin/knowledge-points/${pointId}`);

// --- Admin Exam-Question Association APIs (核心修改) ---
export const getQuestionsForExam = (examId) => apiClient.get(`/admin/exams/${examId}/questions`);
// 新增：将一组题库中的题目ID关联到一份试卷上
export const addQuestionsToExam = (examId, questionIds) => apiClient.post(`/admin/exams/${examId}/questions/associate`, { questionIds });
// 修改：将 deleteQuestion 重命名并修改其功能为 "移除关联"
export const removeQuestionFromExam = (examId, questionId) => apiClient.delete(`/admin/exams/${examId}/questions/${questionId}/dissociate`);


export default apiClient;
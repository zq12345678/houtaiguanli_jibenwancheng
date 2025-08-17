// frontend/src/services/api.js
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

// --- Admin Exam Board APIs ---
export const adminGetAllExamBoards = () => apiClient.get('/admin/examboards');
export const adminCreateExamBoard = (examBoardData) => apiClient.post('/admin/examboards', examBoardData);
export const adminUpdateExamBoard = (id, examBoardData) => apiClient.put(`/admin/examboards/${id}`, examBoardData);
export const adminDeleteExamBoard = (id, cascade = false) => {
    return apiClient.delete(`/admin/examboards/${id}`, { params: { cascade } });
};
export const adminDeleteMultipleExamBoards = (ids) => apiClient.post('/admin/examboards/bulk-delete', { ids });


// --- Admin Subject APIs ---
export const adminGetAllSubjects = (examBoardId) => apiClient.get('/admin/subjects', { params: { examBoardId } });
export const adminCreateSubject = (subjectData) => apiClient.post('/admin/subjects', subjectData);
export const adminUpdateSubject = (id, subjectData) => apiClient.put(`/admin/subjects/${id}`, subjectData);
export const adminDeleteSubject = (id) => apiClient.delete(`/admin/subjects/${id}`);
export const adminGetSubjectById = (id) => apiClient.get(`/admin/subjects/${id}`);
export const adminDeleteMultipleSubjects = (ids) => apiClient.post('/admin/subjects/bulk-delete', { ids });


// --- Admin Exam APIs ---
export const adminGetAllExams = (subjectId) => apiClient.get('/admin/exams', { params: { subjectId } });
export const adminCreateExam = (examData) => apiClient.post('/admin/exams', examData);
export const adminGetExamById = (examId) => apiClient.get(`/admin/exams/${examId}`);
export const adminUpdateExam = (id, examData) => apiClient.put(`/admin/exams/${id}`, examData);
export const adminDeleteExam = (id) => apiClient.delete(`/admin/exams/${id}`);
export const adminDeleteMultipleExams = (ids) => apiClient.post('/admin/exams/bulk-delete', { ids });


// --- Admin Question Bank APIs (核心修复) ---
// 修改 adminGetAllQuestions 函数，使其能够正确处理一个参数对象
export const adminGetAllQuestions = (params = {}) => apiClient.get('/admin/questions', { params });
export const adminGetQuestionById = (questionId) => apiClient.get(`/admin/questions/${questionId}`);
export const adminCreateQuestion = (questionData) => apiClient.post('/admin/questions', questionData);
export const adminUpdateQuestion = (questionId, questionData) => apiClient.put(`/admin/questions/${questionId}`, questionData);
export const adminDeleteQuestion = (questionId) => apiClient.delete(`/admin/questions/${questionId}`);

// --- Admin Knowledge Point APIs ---
export const getAllKnowledgePoints = () => apiClient.get('/admin/knowledge-points');
export const createKnowledgePoint = (pointData) => apiClient.post('/admin/knowledge-points', pointData);
export const updateKnowledgePoint = (pointId, pointData) => apiClient.put(`/admin/knowledge-points/${pointId}`, pointData);
export const deleteKnowledgePoint = (pointId) => apiClient.delete(`/admin/knowledge-points/${pointId}`);

// --- Admin Exam-Question Association APIs ---
export const getQuestionsForExam = (examId) => apiClient.get(`/admin/exams/${examId}/questions`);
export const addQuestionsToExam = (examId, questionIds) => apiClient.post(`/admin/exams/${examId}/questions/associate`, { questionIds });
export const removeQuestionFromExam = (examId, questionId) => apiClient.delete(`/admin/exams/${examId}/questions/${questionId}/dissociate`);


export default apiClient;
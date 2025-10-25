import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://localhost:5000/api';

// 创建axios实例
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// 请求拦截器 - 添加认证token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('获取token失败:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理认证错误
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token过期或无效，清除本地存储
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// 认证API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (username, email, password) => 
    api.post('/auth/register', { username, email, password }),
};

// 决策API
export const decisionsAPI = {
  getAll: (params = {}) => api.get('/decisions', { params }),
  getById: (id) => api.get(`/decisions/${id}`),
  create: (data) => api.post('/decisions', data),
  update: (id, data) => api.put(`/decisions/${id}`, data),
  delete: (id) => api.delete(`/decisions/${id}`),
  selectOption: (id, optionId) => 
    api.post(`/decisions/${id}/select-option`, { optionId }),
};

// AI API
export const aiAPI = {
  suggest: (decisionId, context) => 
    api.post('/ai/suggest', { decisionId, context }),
  quickSuggest: (question, category, options) => 
    api.post('/ai/quick-suggest', { question, category, options }),
  learnPreference: (category, preferenceData) => 
    api.post('/ai/learn-preference', { category, preferenceData }),
};

export default api;

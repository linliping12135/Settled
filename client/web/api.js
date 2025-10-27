// API调用模块

import { authenticatedFetch, getAuthInfo } from './auth.js';

const API_BASE = 'http://localhost:5000/api';

// 健康检查
export async function checkHealth() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();
        return { success: true, data };
    } catch (error) {
        console.error('健康检查失败：', error);
        return { success: false, message: '无法连接到后端服务' };
    }
}

// 获取所有决策
export async function getAllDecisions(status = null, category = null) {
    try {
        let url = '/decisions';
        const params = [];
        
        if (status) params.push(`status=${status}`);
        if (category) params.push(`category=${category}`);
        
        if (params.length > 0) {
            url += '?' + params.join('&');
        }
        
        const response = await authenticatedFetch(url);
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, data };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('获取决策失败：', error);
        return { success: false, message: error.message };
    }
}

// 获取单个决策详情
export async function getDecision(decisionId) {
    try {
        const response = await authenticatedFetch(`/decisions/${decisionId}`);
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, data };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('获取决策详情失败：', error);
        return { success: false, message: error.message };
    }
}

// 创建决策
export async function createDecision(decisionData) {
    try {
        const response = await authenticatedFetch('/decisions', {
            method: 'POST',
            body: JSON.stringify(decisionData)
        });
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, data };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('创建决策失败：', error);
        return { success: false, message: error.message };
    }
}

// 选择选项
export async function selectOption(decisionId, optionId) {
    try {
        const response = await authenticatedFetch(`/decisions/${decisionId}/select-option`, {
            method: 'POST',
            body: JSON.stringify({ optionId })
        });
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, data };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('选择选项失败：', error);
        return { success: false, message: error.message };
    }
}

// 获取AI建议
export async function getAISuggestion(decisionId, context = '') {
    try {
        const response = await authenticatedFetch('/ai/suggest', {
            method: 'POST',
            body: JSON.stringify({ decisionId, context })
        });
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, data };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('获取AI建议失败：', error);
        return { success: false, message: error.message };
    }
}

// 快速决策建议
export async function quickDecisionSuggestion(question, category, options) {
    try {
        const response = await authenticatedFetch('/ai/quick-suggest', {
            method: 'POST',
            body: JSON.stringify({ question, category, options })
        });
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, data };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('获取快速建议失败：', error);
        return { success: false, message: error.message };
    }
}

// 学习用户偏好
export async function learnPreference(category, preferenceData) {
    try {
        const response = await authenticatedFetch('/ai/learn-preference', {
            method: 'POST',
            body: JSON.stringify({ category, preferenceData })
        });
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, data };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('学习偏好失败：', error);
        return { success: false, message: error.message };
    }
}


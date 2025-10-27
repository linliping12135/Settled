// 认证管理模块

const API_BASE = 'http://localhost:5000/api';

// 获取本地存储的认证信息
export function getAuthInfo() {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('currentUser');
    
    if (token && user) {
        try {
            return {
                token,
                user: JSON.parse(user)
            };
        } catch (e) {
            console.error('无法解析用户信息', e);
            return null;
        }
    }
    
    return null;
}

// 保存认证信息
export function saveAuth(user, token) {
    localStorage.setItem('authToken', token);
    localStorage.setItem('currentUser', JSON.stringify(user));
}

// 清除认证信息
export function clearAuth() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
}

// 登录
export async function login(email, password) {
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            saveAuth(data.user, data.token);
            return { success: true, user: data.user };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('登录错误：', error);
        return { success: false, message: '请确保后端服务已启动' };
    }
}

// 注册
export async function register(username, email, password) {
    // 验证输入
    if (!username || !email || !password) {
        return { success: false, message: '请填写完整信息' };
    }
    
    if (password.length < 6) {
        return { success: false, message: '密码至少需要6个字符' };
    }
    
    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            saveAuth(data.user, data.token);
            return { success: true, user: data.user };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('注册错误：', error);
        return { success: false, message: '请确保后端服务已启动' };
    }
}

// 带认证的API请求
export async function authenticatedFetch(url, options = {}) {
    const authInfo = getAuthInfo();
    
    if (!authInfo) {
        throw new Error('未登录');
    }
    
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authInfo.token}`,
        ...options.headers
    };
    
    return fetch(`${API_BASE}${url}`, {
        ...options,
        headers
    });
}


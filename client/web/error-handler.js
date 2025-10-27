// 错误处理模块

// 错误类型枚举
export const ErrorType = {
    NETWORK: 'NETWORK',
    AUTH: 'AUTH',
    API: 'API',
    VALIDATION: 'VALIDATION',
    UNKNOWN: 'UNKNOWN'
};

// 错误提示配置
const errorMessages = {
    [ErrorType.NETWORK]: {
        title: '网络错误',
        message: '无法连接到服务器，请检查网络连接或确认后端服务是否已启动',
        action: '查看后端状态'
    },
    [ErrorType.AUTH]: {
        title: '认证失败',
        message: '登录已过期，请重新登录',
        action: '重新登录'
    },
    [ErrorType.API]: {
        title: '请求失败',
        message: '服务器返回错误',
        action: '重试'
    },
    [ErrorType.VALIDATION]: {
        title: '输入错误',
        message: '请检查输入内容',
        action: '修改输入'
    },
    [ErrorType.UNKNOWN]: {
        title: '未知错误',
        message: '发生了未知错误',
        action: '重试'
    }
};

// 显示错误提示
export function showError(type, customMessage = null) {
    const errorConfig = errorMessages[type] || errorMessages[ErrorType.UNKNOWN];
    
    const errorMessage = customMessage || errorConfig.message;
    
    // 创建错误提示元素
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-toast';
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #ff6b6b, #ee5a6f);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        max-width: 400px;
        animation: slideIn 0.3s ease;
        cursor: pointer;
    `;
    
    errorDiv.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: start; gap: 12px;">
            <div>
                <div style="font-weight: bold; margin-bottom: 4px;">${errorConfig.title}</div>
                <div style="font-size: 14px;">${errorMessage}</div>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" 
                    style="background: none; border: none; color: white; font-size: 20px; cursor: pointer; padding: 0;">
                ×
            </button>
        </div>
    `;
    
    // 添加动画样式
    if (!document.getElementById('error-toast-styles')) {
        const style = document.createElement('style');
        style.id = 'error-toast-styles';
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(errorDiv);
    
    // 点击关闭
    errorDiv.addEventListener('click', () => {
        errorDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => errorDiv.remove(), 300);
    });
    
    // 3秒后自动关闭
    setTimeout(() => {
        if (errorDiv.parentElement) {
            errorDiv.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => errorDiv.remove(), 300);
        }
    }, 3000);
}

// 显示成功提示
export function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-toast';
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #4ecdc4, #44a08d);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        max-width: 400px;
        animation: slideIn 0.3s ease;
        cursor: pointer;
    `;
    
    successDiv.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px;">
            <div>${message}</div>
            <button onclick="this.parentElement.parentElement.remove()" 
                    style="background: none; border: none; color: white; font-size: 20px; cursor: pointer; padding: 0;">
                ×
            </button>
        </div>
    `;
    
    document.body.appendChild(successDiv);
    
    // 点击关闭
    successDiv.addEventListener('click', () => {
        successDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => successDiv.remove(), 300);
    });
    
    // 2秒后自动关闭
    setTimeout(() => {
        if (successDiv.parentElement) {
            successDiv.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => successDiv.remove(), 300);
        }
    }, 2000);
}

// 显示加载提示
export function showLoading(message = '加载中...') {
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'loading-toast';
    loadingDiv.id = 'current-loading';
    loadingDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(255, 255, 255, 0.95);
        color: #333;
        padding: 24px 32px;
        border-radius: 16px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
        z-index: 10001;
        text-align: center;
    `;
    
    loadingDiv.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 12px;">${message}</div>
        <div style="display: inline-block; width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #6200ee; border-radius: 50%; animation: spin 1s linear infinite;"></div>
    `;
    
    // 添加旋转动画
    if (!document.getElementById('loading-animations')) {
        const style = document.createElement('style');
        style.id = 'loading-animations';
        style.textContent = `
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(loadingDiv);
    
    return loadingDiv;
}

// 隐藏加载提示
export function hideLoading() {
    const loading = document.getElementById('current-loading');
    if (loading) {
        loading.remove();
    }
}

// 检查后端连接
export async function checkBackendConnection() {
    try {
        const response = await fetch('http://localhost:5000/api/health');
        const data = await response.json();
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// 显示后端状态
export function showBackendStatus(isConnected) {
    const statusDiv = document.createElement('div');
    statusDiv.className = 'backend-status';
    statusDiv.style.cssText = `
        position: fixed;
        bottom: 80px;
        left: 20px;
        background: ${isConnected ? 'rgba(78, 205, 196, 0.9)' : 'rgba(255, 107, 107, 0.9)'};
        color: white;
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 12px;
        z-index: 1000;
    `;
    
    statusDiv.textContent = isConnected ? '🟢 后端已连接' : '🔴 后端未连接';
    statusDiv.id = 'backend-status';
    
    const existingStatus = document.getElementById('backend-status');
    if (existingStatus) {
        existingStatus.remove();
    }
    
    document.body.appendChild(statusDiv);
}


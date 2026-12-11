/**
 * 用户状态管理 Store
 * 功能：登录、登出、状态重置和自动刷新
 */

// 默认用户状态
const defaultProfile = {
    uuid: '',
    user: 'unknown',
    name: 'No Login',
    expire: 0,
    avatar: 'FqTI4_efMPTwFs2LFBL0pEGFsl8K',
    mail: 'u******n@youloge.com',
    access_token: ''
};

export default defineStore('profile', () => {
    const state = reactive({ ...defaultProfile });

    // 重置为默认状态
    const $reset = () => {
        Object.assign(state, defaultProfile);
    };

    // 登录并保存状态：token 与个人资料统一由 store 写入
    const login = (profile) => {
        if (!profile || !profile.access_token) {
            console.error('登录失败：无效的用户数据');
            return false;
        }
        // 会话凭证：useAuth 与 apiFetch 从 localStorage.youloge 读取
        useStorage('youloge', profile);
        // 个人资料：store 自身从 localStorage.profile 读取
        useStorage('profile', profile);
        reload();
        return true;
    };

    // 清除登录凭证：useStorage 是合并写入，清空必须用整体覆盖
    const clearSession = () => {
        localStorage.setItem('profile', '{}');
        useStorage('youloge', { access_token: '', expire: 0 });
        $reset();
    };

    // 登出并重置状态，同时清除登录凭证
    const logout = () => {
        clearSession();
        window.location.reload();
        // 使用更友好的方式处理登出
        // window.location.href = '/login';
        console.log('用户已登出');
    };

    // 从存储加载状态
    const reload = () => {
        try {
            const profile = useStorage('profile') || {};
            const { access_token, expire } = profile;
            
            // 验证token是否有效
            const isValid = access_token && expire > (Date.now() / 1000);
            
            if (isValid) {
                Object.assign(state, profile);
                return true;
            } else if (access_token) {
                // token已过期，仅清除凭证，不再 reload 页面（避免刷新死循环）
                console.log('Token已过期，需要重新登录');
                clearSession();
            }
            
            return false;
        } catch (error) {
            console.error('加载用户状态失败:', error);
            return false;
        }
    };

    // 初始化 - 在 Store 定义时立即执行
    reload();
    
    // 设置页面可见性监听
    document.addEventListener('visibilitychange', () => {
        // 页面重新变为可见时，检查用户状态
        if (document.visibilityState === 'visible') {
            reload();
        }
    });

    return {
        ...toRefs(state),
        login,
        logout,
        $reset
    };
});
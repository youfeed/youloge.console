/**
 * 用户状态管理 Store
 * 功能：登录、登出、状态重置、静默续期
 */

// 默认用户状态
const defaultProfile = {
    uuid: '',
    user: 'unknown',
    name: 'No Login',
    expire: 0,
    avatar: 'FqTI4_efMPTwFs2LFBL0pEGFsl8K',
    mail: 'u******n@youloge.com',
    access_token: '',
    refresh_token: ''
};

// refresh_token 有效期：access_token 到期后再延长 7 天
const REFRESH_TOKEN_EXTRA_SECONDS = 7 * 24 * 60 * 60;

// 当前 Unix 秒
const nowSeconds = () => Math.floor(Date.now() / 1000);

export default defineStore('profile', () => {
    const state = reactive({ ...defaultProfile });
    let refreshingPromise = null;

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
        const nextProfile = {
            ...profile,
            expire: Number(profile.expire) || 0,
            refresh_token: profile.refresh_token || ''
        };
        // 覆盖写入，避免旧 refresh_token 残留
        localStorage.setItem('youloge', JSON.stringify(nextProfile));
        localStorage.setItem('profile', JSON.stringify(nextProfile));
        Object.assign(state, nextProfile);
        return true;
    };

    // 清除登录凭证：useStorage 是合并写入，清空必须用整体覆盖
    const clearSession = () => {
        localStorage.setItem('profile', '{}');
        localStorage.setItem('youloge', JSON.stringify({ access_token: '', refresh_token: '', expire: 0 }));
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

    // 判断 refresh_token 是否仍在续期窗口内
    const canRefresh = (profile) => {
        const target = profile || useStorage('profile') || {};
        const { refresh_token, expire } = target;
        const expireAt = Number(expire) || 0;
        return Boolean(refresh_token && expireAt > 0 && nowSeconds() < expireAt + REFRESH_TOKEN_EXTRA_SECONDS);
    };

    // 静默续期：先换 code，再用 code 获取完整用户信息
    const refreshSession = () => {
        if (refreshingPromise) {
            return refreshingPromise;
        }
        refreshingPromise = (async () => {
            try {
                const auth = useStorage('youloge') || {};
                if (!auth.refresh_token) {
                    throw new Error('缺少 refresh_token');
                }
                const result = await apiFetch('login/refresh', {
                    refresh_token: auth.refresh_token,
                    redirect: true
                });
                const code = typeof result === 'string' ? result : result?.code;
                if (!code) {
                    throw new Error('续期未返回授权码');
                }
                const profile = await apiFetch('login/authorize', { code });
                if (!login(profile)) {
                    throw new Error('续期未返回有效用户信息');
                }
                return true;
            } catch (error) {
                console.error('静默续期失败:', error);
                clearSession();
                return false;
            } finally {
                refreshingPromise = null;
            }
        })();
        return refreshingPromise;
    };

    // 从存储加载状态：过期但可续期时保留凭证，交由 Login 页面静默续期
    const reload = () => {
        try {
            const profile = useStorage('profile') || {};
            const { access_token, expire } = profile;
            const expireAt = Number(expire) || 0;

            // access_token 仍在有效期内
            if (access_token && expireAt > nowSeconds()) {
                Object.assign(state, profile);
                return true;
            }

            // access_token 已过期，但 refresh_token 仍可续期
            if (canRefresh(profile)) {
                Object.assign(state, profile);
                return false;
            }

            if (access_token || profile.refresh_token) {
                console.log('登录凭证已过期，需要重新登录');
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
        $reset,
        clearSession,
        reload,
        canRefresh,
        refreshSession
    };
});

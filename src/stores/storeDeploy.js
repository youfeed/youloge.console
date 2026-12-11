/**
 * 请求配置 Store
 * 统一管理 apiFetch / vipFetch 的请求参数，配置持久化到 localStorage.deployConfig
 */
const defaultConfig = {
    APIURL: 'https://api.youloge.com',
    VIPURL: 'https://vip.youloge.com',
    APIKEY: '',
    timeout: 5000,
    headers: '',
    remarks: ''
};

export default defineStore('deploy', () => {
    const state = reactive({ ...defaultConfig });

    // 恢复默认配置
    const $reset = () => {
        Object.assign(state, defaultConfig);
    };

    // 读取配置：优先本地持久配置，缺省项回退到运行时配置
    const load = () => {
        const saved = useStorage('deployConfig') || {};
        const config = useConfig('youloge') || {};
        const legacy = useStorage('youloge') || {};
        Object.assign(state, {
            ...defaultConfig,
            APIURL: config.APIURL || defaultConfig.APIURL,
            VIPURL: config.VIPURL || defaultConfig.VIPURL,
            // 兼容旧版登录页写入 localStorage.youloge 的 APIKEY
            APIKEY: config.APIKEY || legacy.APIKEY || defaultConfig.APIKEY,
            ...saved
        });
        return state;
    };

    // 保存配置，并同步运行时配置供其他请求模块使用
    const save = (config = state) => {
        Object.assign(state, config);
        useStorage('deployConfig', { ...state });
        useConfig('youloge', { APIURL: state.APIURL, VIPURL: state.VIPURL, APIKEY: state.APIKEY });
        return state;
    };

    // 清空本地持久配置
    const clear = () => {
        localStorage.removeItem('deployConfig');
        $reset();
    };

    // 解析自定义请求头，格式非法时忽略
    const customHeaders = () => {
        if (!state.headers) {
            return {};
        }
        try {
            const value = JSON.parse(state.headers);
            return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
        } catch (error) {
            console.error('自定义 Headers 解析失败:', error);
            return {};
        }
    };

    // 校验自定义请求头格式
    const validHeaders = () => {
        if (!state.headers) {
            return true;
        }
        try {
            const value = JSON.parse(state.headers);
            return !!value && typeof value === 'object' && !Array.isArray(value);
        } catch (error) {
            return false;
        }
    };

    load();

    return {
        ...toRefs(state),
        load,
        save,
        clear,
        $reset,
        customHeaders,
        validHeaders
    };
});

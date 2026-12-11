<template>
    <div class="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <div class="w-full max-w-md">
            <!-- Logo -->
            <div class="mb-6 text-center">
                <div
                    class="inline-flex items-center justify-center w-12 h-12 mb-4 bg-blue-500 text-white rounded-lg text-xl font-bold">
                    Y</div>
                <h1 class="text-2xl font-semibold text-gray-800">Youloge 管理控制台</h1>
                <p class="mt-1 text-sm text-gray-500">内容审核与系统配置</p>
            </div>

            <!-- 登录卡片 -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 class="text-lg font-semibold text-gray-800 pb-3 border-b border-gray-200">身份验证</h2>

                <!-- 一、展示本地缓存的 APIKEY -->
                <div class="mt-5 space-y-3">
                    <div class="flex items-center justify-between">
                        <span class="block text-sm font-medium text-gray-700">APIKEY 配置</span>
                        <button type="button" @click="handleEditConfig"
                            class="px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700">
                            修改配置
                        </button>
                    </div>
                    <div class="flex items-center px-3 py-2.5 border border-gray-300 rounded bg-gray-50">
                        <span class="flex-1 min-w-0 pr-2 font-mono text-sm truncate"
                            :class="apikey ? 'text-gray-800' : 'text-gray-400'">{{ displayApikey }}</span>
                        <button v-if="apikey" type="button" :aria-label="showApikey ? '隐藏 APIKEY' : '显示 APIKEY'"
                            @click="showApikey = !showApikey" class="shrink-0 text-gray-400 hover:text-gray-600">
                            <!-- 睁眼 / 闭眼图标，随可视状态切换 -->
                            <svg v-if="showApikey" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5"
                                viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round"
                                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                <path stroke-linecap="round" stroke-linejoin="round"
                                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5"
                                viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round"
                                    d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243" />
                            </svg>
                        </button>
                    </div>
                    <p class="text-xs text-gray-500">使用本地缓存的 APIKEY 标识开发者身份，如需变更请修改配置</p>
                </div>

                <div class="my-5 border-t border-gray-100"></div>

                <!-- 二、使用拥有该 APIKEY 的邮箱登录 -->
                <div class="flex items-start gap-3 p-3 bg-blue-50 rounded">
                    <div class="w-8 h-8 shrink-0 bg-blue-100 text-blue-600 rounded flex items-center justify-center">
                        <span class="text-lg">👤</span>
                    </div>
                    <div>
                        <p class="text-sm font-medium text-gray-800">邮箱身份验证</p>
                        <p class="mt-1 text-xs text-gray-500">请使用拥有该 APIKEY 的邮箱进行登录</p>
                    </div>
                </div>

                <!-- 触发 OAuth2 整页跳转 -->
                <button @click="handleLoginClick" :disabled="loading"
                    class="mt-5 w-full py-2.5 bg-blue-500 text-white rounded font-medium shadow-sm hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed">
                    {{ loading ? '登录中...' : '立即登录' }}
                </button>

                <p class="mt-3 text-center text-xs text-gray-400">
                    点击按钮跳转至 open.youloge.com 完成 OAuth2 授权
                </p>
            </div>

            <!-- 底部信息 -->
            <p class="mt-6 text-center text-xs text-gray-400">© 2024 Youloge Console. All rights reserved.</p>
        </div>
    </div>
</template>

<script setup>
const router = useRouter();
const stateProfile = storeProfile();
const stateDeploy = storeDeploy();

const state = reactive({
    apikey: '',
    showApikey: false,
    loading: false,
});
const { apikey, showApikey, loading } = toRefs(state);

// APIKEY 展示文本，默认以圆点遮蔽
const displayApikey = computed(() => {
    if (!apikey.value) {
        return '未配置 APIKEY';
    }
    return showApikey.value ? apikey.value : '•'.repeat(Math.min(apikey.value.length, 32));
});

/**
 * 解析 OAuth2 回调参数，兼容查询串与 hash 路由两种回传位置
 */
const parseCallbackParams = () => {
    const params = {};
    new URLSearchParams(location.search).forEach((value, key) => {
        params[key] = value;
    });
    const hash = location.hash || '';
    const mark = hash.indexOf('?');
    // 兼容 hash 路由的 '#/login?code=...' 与隐式流的 '#access_token=...'
    const raw = mark > -1 ? hash.slice(mark + 1) : (hash.includes('=') ? hash.slice(1) : '');
    if (raw) {
        new URLSearchParams(raw).forEach((value, key) => {
            params[key] = value;
        });
    }
    return params;
};

/**
 * 清除地址栏中的回调参数，避免重复处理
 */
const clearCallbackParams = () => {
    history.replaceState(null, '', location.pathname);
};

/**
 * 前往开发配置页修改 APIKEY
 */
const handleEditConfig = () => {
    router.push('/deploy');
};

/**
 * OAuth2 回调处理：code 换取登录信息后写入本地缓存
 */
const handleCallback = async () => {
    const params = parseCallbackParams();
    const isCallback = ['code', 'access_token', 'token', 'signature', 'error'].some(key => params[key]);
    if (!isCallback) {
        return false;
    }
    clearCallbackParams();
    if (params.error) {
        useMessage?.error(params.error_description || params.error);
        return true;
    }

    state.loading = true;
    try {
        let profile = null;
        // 授权码模式：回调带回 code，需调用 login/authorize 换取登录信息
        if (params.code) {
            profile = await apiFetch('login/authorize', { code: params.code, state: 100 });
            console.log('profile', profile)
        }
        // 拿到登录信息后统一交给 storeProfile 存储 token 与个人资料
        if (!stateProfile.login(profile)) {
            useMessage?.warning('授权成功，但未获取到 access_token，请重新登录');
            return true;
        }
        useMessage?.success('登录成功');
        router.replace('/');
    } catch (error) {
        console.error('换取登录信息失败:', error);
        useMessage?.error(error?.message || '登录失败，请重试');
    } finally {
        state.loading = false;
    }
    return true;
};

/**
 * 跳转到 open.youloge.com 完成 OAuth2 登录
 */
const handleLoginClick = () => {
    if (!state.apikey) {
        useMessage?.error('请先配置 APIKEY');
        router.push('/deploy');
        return;
    }
    const redirectUri = `${location.origin}/login`;
    const url = new URL('https://open.youloge.com/login.html');
    url.searchParams.set('client_id', state.apikey);
    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('state', 100);
    location.href = url.href;
};

onMounted(() => {
    state.apikey = stateDeploy.APIKEY || '';
    handleCallback();
});
</script>

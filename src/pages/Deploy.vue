<template>
    <SiteHeader />
    <div class="p-5 max-w-[800px] mx-auto">
        <!-- 页面头部 -->
        <div class="mb-5">
            <h1 class="text-2xl font-semibold text-gray-800">网络配置</h1>
            <p class="text-sm text-gray-500 mt-1">配置 apiFetch / vipFetch 的请求地址、凭证与超时参数，保存后立即生效</p>
        </div>

        <!-- 当前生效配置 -->
        <div class="mb-5 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 text-sm text-blue-800">
            <span class="font-medium">当前生效：</span>
            <span class="ml-1">{{ stateDeploy.APIURL || '未配置' }}</span>
            <span class="mx-2 text-blue-300">|</span>
            <span>VIP {{ stateDeploy.VIPURL || '未配置' }}</span>
            <span class="mx-2 text-blue-300">|</span>
            <span>超时 {{ stateDeploy.timeout }} ms</span>
        </div>

        <!-- 配置表单 -->
        <div class="bg-white rounded-lg shadow-sm p-6">
            <form class="space-y-6" @submit.prevent="handleSave">
                <!-- 接口配置 -->
                <div class="space-y-4">
                    <h2 class="text-base font-medium text-gray-800 pb-2 border-b border-gray-200">接口配置</h2>

                    <div class="flex flex-col gap-2">
                        <label for="api-url" class="text-sm font-medium text-gray-700">API 地址</label>
                        <input
                            id="api-url"
                            v-model="stateDeploy.APIURL"
                            type="text"
                            placeholder="https://api.example.com"
                            class="w-full px-3 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                        <p class="text-xs text-gray-500">apiFetch 请求的基础地址，对应 Organization 接口域名</p>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="vip-url" class="text-sm font-medium text-gray-700">VIP 地址</label>
                        <input
                            id="vip-url"
                            v-model="stateDeploy.VIPURL"
                            type="text"
                            placeholder="https://vip.example.com"
                            class="w-full px-3 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                        <p class="text-xs text-gray-500">vipFetch 请求的基础地址，用于开发者后台接口</p>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="api-key" class="text-sm font-medium text-gray-700">APIKEY</label>
                        <div class="relative">
                            <input
                                id="api-key"
                                v-model="stateDeploy.APIKEY"
                                :type="showApiKey ? 'text' : 'password'"
                                autocomplete="off"
                                placeholder="请输入 API KEY"
                                class="w-full pl-3 pr-11 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            />
                            <button
                                type="button"
                                :aria-label="showApiKey ? '隐藏 API KEY' : '显示 API KEY'"
                                @click="showApiKey = !showApiKey"
                                class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                            >
                                <svg v-if="showApiKey" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243" />
                                </svg>
                            </button>
                        </div>
                        <p class="text-xs text-gray-500">作为 Organization 请求头发送，用于标识开发者身份</p>
                    </div>
                </div>

                <!-- 请求参数 -->
                <div class="space-y-4">
                    <h2 class="text-base font-medium text-gray-800 pb-2 border-b border-gray-200">请求参数</h2>

                    <div class="flex flex-col gap-2">
                        <label for="timeout" class="text-sm font-medium text-gray-700">超时时间（毫秒）</label>
                        <input
                            id="timeout"
                            v-model.number="stateDeploy.timeout"
                            type="number"
                            min="1000"
                            max="60000"
                            step="1000"
                            class="w-full px-3 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                        <p class="text-xs text-gray-500">单次请求超时上限，范围 1000 - 60000，默认 5000</p>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="headers" class="text-sm font-medium text-gray-700">自定义 Headers</label>
                        <textarea
                            id="headers"
                            v-model="stateDeploy.headers"
                            rows="4"
                            placeholder='{"X-Trace-Id": "console"}'
                            class="w-full px-3 py-2.5 border border-gray-300 rounded text-sm font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        ></textarea>
                        <p class="text-xs" :class="stateDeploy.validHeaders() ? 'text-gray-500' : 'text-red-500'">
                            {{ stateDeploy.validHeaders() ? 'JSON 对象格式，将合并到请求头中' : '格式错误：请输入合法的 JSON 对象' }}
                        </p>
                    </div>
                </div>

                <!-- 备注 -->
                <div class="space-y-4">
                    <h2 class="text-base font-medium text-gray-800 pb-2 border-b border-gray-200">其他</h2>
                    <div class="flex flex-col gap-2">
                        <label for="remarks" class="text-sm font-medium text-gray-700">备注</label>
                        <textarea
                            id="remarks"
                            v-model="stateDeploy.remarks"
                            rows="2"
                            placeholder="配置说明..."
                            class="w-full px-3 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        ></textarea>
                    </div>
                </div>

                <!-- 操作按钮 -->
                <div class="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                    <button
                        type="button"
                        @click="handleReset"
                        class="px-5 py-2.5 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
                    >
                        恢复默认
                    </button>
                    <button
                        type="submit"
                        :disabled="saving"
                        class="px-5 py-2.5 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {{ saving ? '保存中...' : '保存配置' }}
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>

<script setup>
const stateDeploy = storeDeploy();
const state = reactive({
    showApiKey: false,
    saving: false
});
const { showApiKey, saving } = toRefs(state);

/**
 * 校验并保存 apiFetch / vipFetch 请求配置
 */
const handleSave = () => {
    if (!(stateDeploy.APIURL || '').trim()) {
        useMessage?.error('请填写 API 地址');
        return;
    }
    if (!(stateDeploy.VIPURL || '').trim()) {
        useMessage?.error('请填写 VIP 地址');
        return;
    }
    if (!stateDeploy.validHeaders()) {
        useMessage?.error('自定义 Headers 必须是合法的 JSON 对象');
        return;
    }
    const timeout = Number(stateDeploy.timeout);
    if (!timeout || timeout < 1000 || timeout > 60000) {
        useMessage?.error('超时时间需在 1000 - 60000 毫秒之间');
        return;
    }
    state.saving = true;
    try {
        stateDeploy.save({
            APIURL: stateDeploy.APIURL.trim(),
            VIPURL: stateDeploy.VIPURL.trim(),
            APIKEY: (stateDeploy.APIKEY || '').trim(),
            timeout,
            headers: stateDeploy.headers || '',
            remarks: stateDeploy.remarks || ''
        });
        useMessage?.success('请求配置已保存');
    } catch (error) {
        console.error('保存配置失败:', error);
        useMessage?.error('保存配置失败');
    } finally {
        state.saving = false;
    }
};

/**
 * 清除本地配置并恢复默认值
 */
const handleReset = () => {
    if (!confirm('确定要恢复默认配置吗?')) {
        return;
    }
    stateDeploy.clear();
    useMessage?.info('已恢复默认配置');
};
</script>

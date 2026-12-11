<template>
    <div class="p-5 max-w-[1400px] mx-auto">
        <!-- 页面头部 -->
        <div class="flex justify-between items-center mb-5">
            <div>
                <h1 class="text-2xl font-semibold text-gray-800">操作日志</h1>
                <p class="text-sm text-gray-500 mt-1">{{ subject }} · {{ uuid || '全部主体' }}</p>
            </div>
            <button
                @click="router.back()"
                class="px-4 py-2 bg-white text-gray-600 border border-gray-300 rounded text-sm hover:border-blue-500 hover:text-blue-500 transition-colors"
            >
                返回
            </button>
        </div>

        <!-- 日志列表 -->
        <div class="bg-white rounded-lg shadow-sm overflow-hidden">
            <div v-if="loading" class="py-16 text-center text-gray-500 text-sm">加载中...</div>
            <div v-else-if="error" class="py-16 text-center">
                <p class="text-red-500 text-sm">{{ error }}</p>
                <button
                    @click="loadLogs"
                    class="mt-4 px-4 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                >
                    重新加载
                </button>
            </div>
            <template v-else>
                <table class="w-full text-sm">
                    <thead class="bg-gray-50 text-gray-500">
                        <tr>
                            <th class="text-left px-4 py-3 font-medium">时间</th>
                            <th class="text-left px-4 py-3 font-medium">操作人</th>
                            <th class="text-left px-4 py-3 font-medium">动作</th>
                            <th class="text-left px-4 py-3 font-medium">详情</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="item in logs"
                            :key="item.id || item.uuid || item.created"
                            class="border-t border-gray-100 hover:bg-gray-50"
                        >
                            <td class="px-4 py-3 text-gray-500">{{ formatTime(item.created || item.time) }}</td>
                            <td class="px-4 py-3 text-gray-600">{{ item.operator || item.user || '-' }}</td>
                            <td class="px-4 py-3 text-gray-600">{{ item.action || '-' }}</td>
                            <td class="px-4 py-3 text-gray-500">{{ item.detail || item.remark || '-' }}</td>
                        </tr>
                        <tr v-if="logs.length === 0">
                            <td colspan="4" class="px-4 py-16 text-center text-gray-400">暂无日志记录</td>
                        </tr>
                    </tbody>
                </table>
            </template>
        </div>
    </div>
</template>

<script setup>
const route = useRoute();
const router = useRouter();
const subject = computed(() => route.params.subject || '');
const uuid = computed(() => route.query.uuid || '');

const state = reactive({
    logs: [],
    loading: false,
    error: ''
});
const { logs, loading, error } = toRefs(state);

// 加载当前主体的操作日志
const loadLogs = async () => {
    state.loading = true;
    state.error = '';
    try {
        const result = await vipFetch(`${subject.value}/logger`, { uuid: uuid.value });
        logs.value = result?.data || result || [];
    } catch (err) {
        logs.value = [];
        state.error = err.message || '日志加载失败';
    } finally {
        state.loading = false;
    }
};

// 格式化时间
const formatTime = (value) => {
    if (!value) {
        return '-';
    }
    return new Date(String(value).replace(' ', 'T')).toLocaleString('zh-CN', { hour12: false });
};

onMounted(loadLogs);
</script>

<template>
    <div class="p-5 max-w-[1400px] mx-auto">
        <!-- 欢迎区域 -->
        <div class="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-10 rounded-xl mb-7 shadow-lg shadow-indigo-500/20">
            <h1 class="text-3xl font-semibold mb-2">欢迎回来, {{ stateProfile?.name || '用户' }}!</h1>
            <p class="text-base text-white/90">今天是 {{ currentDate }}, 祝您工作愉快</p>
        </div>

        <!-- 统计卡片 -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-7">
            <div
                v-for="card in statCards"
                :key="card.key"
                class="bg-white rounded-xl p-6 shadow-sm flex items-center gap-4 hover:-translate-y-1 hover:shadow-md transition-all duration-200"
            >
                <div :class="['w-14 h-14 rounded-xl flex items-center justify-center shrink-0', card.bgColor]">
                    <AppIcon :name="card.icon" class="text-2xl text-white" />
                </div>
                <div class="min-w-0">
                    <p class="text-3xl font-bold text-gray-800 leading-tight">{{ card.value }}</p>
                    <p class="text-sm text-gray-400 mt-1">{{ card.label }}</p>
                </div>
            </div>
        </div>

        <!-- 快捷通道 -->
        <div class="mb-7">
            <h2 class="text-xl font-semibold text-gray-800 mb-5">快捷通道</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                <router-link
                    v-for="item in quickItems"
                    :key="item.path"
                    :to="item.path"
                    class="bg-white rounded-xl p-6 shadow-sm flex items-center gap-5 no-underline hover:-translate-y-1 hover:shadow-md transition-all duration-200"
                >
                    <div :class="['w-16 h-16 rounded-xl flex items-center justify-center shrink-0', item.bgColor]">
                        <AppIcon :name="item.icon" class="text-3xl text-white" />
                    </div>
                    <div class="min-w-0">
                        <h3 class="text-lg font-semibold text-gray-800 mb-1">{{ item.title }}</h3>
                        <p class="text-sm text-gray-400">{{ item.desc }}</p>
                    </div>
                </router-link>
            </div>
        </div>

        <!-- 最近操作日志 -->
        <div class="bg-white rounded-xl p-6 shadow-sm">
            <div class="flex items-center justify-between mb-5">
                <h2 class="text-xl font-semibold text-gray-800">最近操作日志</h2>
                <span class="text-xs text-gray-400">{{ logs.length }} 条记录</span>
            </div>

            <div class="h-[420px] overflow-y-auto pr-2">
                <div v-if="logLoading && logs.length === 0" class="py-12 text-center text-sm text-gray-500">加载中...</div>
                <div v-else-if="logError && logs.length === 0" class="py-12 text-center">
                    <p class="text-sm text-red-500">{{ logError }}</p>
                    <button
                        @click="reloadLogs"
                        class="mt-4 px-4 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                    >
                        重新加载
                    </button>
                </div>
                <div v-else-if="logs.length === 0" class="py-12 text-center text-sm text-gray-400">暂无操作日志</div>
                <div v-else class="space-y-3">
                    <div
                        v-for="log in logs"
                        :key="log.uuid"
                        class="border border-gray-100 rounded-lg px-4 py-3 hover:bg-gray-50 transition-colors"
                    >
                        <div class="flex items-start justify-between gap-4">
                            <div class="flex items-center gap-3 min-w-0">
                                <img
                                    v-if="log.account?.avatar"
                                    :src="useImage(log.account.avatar, 80)"
                                    :alt="getOperatorName(log)"
                                    class="w-9 h-9 rounded-full object-cover bg-gray-100 shrink-0"
                                />
                                <div class="min-w-0">
                                    <div class="text-sm text-gray-800 truncate">{{ getOperatorName(log) }}</div>
                                    <div class="text-xs text-gray-400 truncate">{{ formatTime(log.created) }}</div>
                                </div>
                            </div>
                            <span
                                class="px-2 py-1 rounded text-xs shrink-0"
                                :class="getFieldClass(log.field)"
                            >
                                {{ getFieldText(log.field) }}
                            </span>
                        </div>
                        <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                            <div class="flex items-center gap-2 min-w-0">
                                <span class="text-gray-400 shrink-0">操作对象</span>
                                <span class="text-gray-700 truncate max-w-[320px]">{{ getOwnerTitle(log) }}</span>
                                <span class="text-xs text-gray-400">#{{ log.owner?.uuid || '-' }}</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <span class="text-gray-400 shrink-0">变更</span>
                                <span class="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">{{ getOldValue(log) }}</span>
                                <span class="text-gray-400">→</span>
                                <span class="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded text-xs">{{ getNewValue(log) }}</span>
                            </div>
                        </div>
                        <div v-if="getRemark(log)" class="mt-2 text-sm text-gray-600 bg-gray-50 rounded px-3 py-2">
                            {{ getRemark(log) }}
                        </div>
                    </div>
                </div>
            </div>

            <div class="mt-5 flex items-center justify-center gap-3">
                <button
                    v-if="logCursor"
                    @click="loadMoreLogs"
                    :disabled="logLoadingMore"
                    class="px-5 py-2 border border-gray-300 rounded text-sm text-gray-600 hover:border-blue-500 hover:text-blue-500 transition-colors disabled:opacity-50"
                >
                    {{ logLoadingMore ? '加载中...' : '加载更多' }}
                </button>
                <span v-else-if="logs.length" class="text-xs text-gray-400">已加载全部日志</span>
            </div>
        </div>
    </div>
</template>

<script setup>
const stateProfile = storeProfile();

// 首页数据：统计概述与最近操作日志
const state = reactive({
    account: 0,
    drive: 0,
    notes: 0,
    video: 0,
    logs: [],
    logCursor: '',
    logLoading: false,
    logLoadingMore: false,
    logError: ''
});
const {
    account,
    drive,
    notes,
    video,
    logs,
    logCursor,
    logLoading,
    logLoadingMore,
    logError
} = toRefs(state);

// 每页日志条数
const pageSize = 20;

// 当前日期
const currentDate = computed(() => {
    const now = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    return now.toLocaleDateString('zh-CN', options);
});

// 格式化数量
const formatCount = (value) => Number(value || 0).toLocaleString('zh-CN');

// 格式化完整时间：YYYY-MM-DD HH:mm:ss
const formatTime = (value) => {
    if (!value) {
        return '-';
    }
    const date = new Date(String(value).replace(' ', 'T'));
    if (Number.isNaN(date.getTime())) {
        return String(value);
    }
    const pad = (number) => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

// 统计卡片：与 index/overview 返回字段一一对应
const statCards = computed(() => [
    { key: 'account', label: '账户总数', value: formatCount(account.value), icon: 'person', bgColor: 'bg-blue-500' },
    { key: 'drive', label: '云盘数量', value: formatCount(drive.value), icon: 'cloud', bgColor: 'bg-emerald-500' },
    { key: 'notes', label: '笔记数量', value: formatCount(notes.value), icon: 'description', bgColor: 'bg-orange-500' },
    { key: 'video', label: '视频数量', value: formatCount(video.value), icon: 'movie', bgColor: 'bg-purple-500' }
]);

// 快捷通道
const quickItems = [
    { path: '/account', title: '账户管理', desc: '管理用户账户和权限', icon: 'person', bgColor: 'bg-blue-500' },
    { path: '/material', title: '素材管理', desc: '管理媒体素材', icon: 'folder', bgColor: 'bg-emerald-500' },
    { path: '/video', title: '视频管理', desc: '管理视频内容', icon: 'movie', bgColor: 'bg-purple-500' },
    { path: '/deploy', title: '部署配置', desc: '配置部署参数', icon: 'settings', bgColor: 'bg-orange-500' }
];

// 字段中文映射
const fieldLabelMap = {
    status: '状态',
    price: '价格',
    amount: '金额',
    description: '描述'
};

// 获取字段展示文本
const getFieldText = (field) => fieldLabelMap[field] || field || '字段';

// 根据字段返回标签样式
const getFieldClass = (field) => {
    if (field === 'status') {
        return 'bg-emerald-50 text-emerald-600';
    }
    if (['price', 'amount'].includes(field)) {
        return 'bg-amber-50 text-amber-600';
    }
    return 'bg-blue-50 text-blue-600';
};

// 获取操作人名称
const getOperatorName = (log) => log?.account?.name || log?.account?.user || log?.account?.mail || '-';

// 获取被操作对象标题
const getOwnerTitle = (log) => log?.owner?.title || log?.owner?.uuid || '-';

// 展示旧值 / 新值，空值用 - 占位
const displayValue = (value) => value === null || value === undefined || value === '' ? '-' : String(value);

const getOldValue = (log) => displayValue(log?.oldest);

const getNewValue = (log) => displayValue(log?.latest);

// 获取备注
const getRemark = (log) => log?.remark || '';

// 归一化日志列表，兼容 data / logs / 直接数组
const normalizeLogs = (result) => {
    const payload = result?.data ?? result?.logs ?? result ?? [];
    return Array.isArray(payload) ? payload : [];
};

// 加载统计概述
const loadOverview = async () => {
    try {
        const result = await vipFetch('index/overview');
        const data = result?.data || result || {};
        account.value = Number(data.account) || 0;
        drive.value = Number(data.drive) || 0;
        notes.value = Number(data.notes) || 0;
        video.value = Number(data.video) || 0;
    } catch (err) {
        // 接口异常时保留默认 0
    }
};

// 加载操作日志：append 为 true 时按游标追加
const loadLogs = async (cursor = null, append = false) => {
    if (append) {
        if (logLoadingMore.value || !cursor) {
            return;
        }
        logLoadingMore.value = true;
    } else {
        logLoading.value = true;
        logError.value = '';
    }
    try {
        const result = await vipFetch('index/logger', { cursor, limit: pageSize });
        const list = normalizeLogs(result);
        logs.value = append ? [...logs.value, ...list] : list;
        logCursor.value = result?.next_cursor || '';
    } catch (err) {
        logError.value = err.message || '日志加载失败';
        if (append) {
            useMessage?.error(logError.value);
        } else {
            logs.value = [];
            logCursor.value = '';
        }
    } finally {
        logLoading.value = false;
        logLoadingMore.value = false;
    }
};

// 重置并重新加载日志
const reloadLogs = () => {
    logs.value = [];
    logCursor.value = '';
    logError.value = '';
    loadLogs(null, false);
};

// 按游标加载更多日志
const loadMoreLogs = () => {
    if (!logCursor.value) {
        return;
    }
    loadLogs(logCursor.value, true);
};

onMounted(() => {
    loadOverview();
    loadLogs();
});
</script>

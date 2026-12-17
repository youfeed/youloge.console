<template>
    <div class="p-5 max-w-[1400px] mx-auto">
        <!-- 欢迎区域 -->
        <div class="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-10 rounded-xl mb-7 shadow-lg shadow-indigo-500/20">
            <h1 class="text-3xl font-semibold mb-2">欢迎回来, {{ stateProfile?.name || '用户' }}!</h1>
            <p class="text-base text-white/90">今天是 {{ currentDate }}, 祝您工作愉快</p>
        </div>

        <!-- 统计卡片 -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 mb-7">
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

        <!-- 最近操作日志 -->
        <div class="bg-white rounded-xl p-6 shadow-sm">
            <div class="flex items-center justify-between mb-5">
                <h2 class="text-xl font-semibold text-gray-800">最近操作日志</h2>
                <span v-if="logLoading || logLoadingMore" class="text-xs text-gray-400">加载中...</span>
            </div>

            <div ref="logScrollContainer" class="h-[420px] overflow-y-auto pr-2">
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
                                    v-if="getOwnerIcon(log)"
                                    :src="useImage(getOwnerIcon(log), 80)"
                                    :alt="getOwnerTitle(log)"
                                    class="w-10 h-10 rounded object-cover bg-gray-100 shrink-0"
                                />
                                <span v-else class="w-10 h-10 rounded bg-gray-100 flex items-center justify-center shrink-0">
                                    <AppIcon name="folder" class="text-lg text-gray-400" />
                                </span>
                                <div class="min-w-0">
                                    <div class="text-sm text-gray-800 truncate">{{ getOwnerTitle(log) }}</div>
                                    <div class="text-xs text-gray-400 truncate">{{ log.owner?.description || '-' }}</div>
                                    <div class="text-xs text-gray-400">#{{ log.owner?.uuid || '-' }}</div>
                                </div>
                            </div>
                            <div class="flex items-center gap-2 shrink-0 text-xs">
                                <span class="px-2 py-1 rounded bg-blue-50 text-blue-600">{{ log.field }}</span>
                                <span class="text-gray-500">{{ log.oldest }} → {{ log.latest }}</span>
                            </div>
                        </div>
                        <div class="mt-3 flex items-center gap-2 min-w-0 text-xs text-gray-400">
                            <img
                                v-if="log.account?.avatar"
                                :src="useImage(log.account.avatar, 80)"
                                :alt="getOperatorName(log)"
                                class="w-5 h-5 rounded-full object-cover bg-gray-100 shrink-0"
                            />
                            <span class="text-gray-600 truncate">{{ getOperatorName(log) }}</span>
                            <span class="shrink-0">{{ formatTime(log.created) }}</span>
                        </div>
                        <div v-if="getRemark(log)" class="mt-2 text-sm text-gray-600 bg-gray-50 rounded px-3 py-2">
                            {{ getRemark(log) }}
                        </div>
                    </div>
                </div>
                <div ref="logLoadMoreRef" class="h-8"></div>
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
    article: 0,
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
    article,
    video,
    logs,
    logCursor,
    logLoading,
    logLoadingMore,
    logError
} = toRefs(state);

// 每页日志条数
const pageSize = 20;

// 日志列表滚动容器、底部哨兵与观察器
const logScrollContainer = useTemplateRef('logScrollContainer');
const logLoadMoreRef = useTemplateRef('logLoadMoreRef');
const logIo = shallowRef(null);
let observedLogRoot = null;
let logInitRequested = false;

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
    { key: 'article', label: '文章数量', value: formatCount(article.value), icon: 'article', bgColor: 'bg-rose-500' },
    { key: 'video', label: '视频数量', value: formatCount(video.value), icon: 'movie', bgColor: 'bg-purple-500' }
]);

// 获取操作人名称
const getOperatorName = (log) => log?.account?.name || log?.account?.user || log?.account?.mail || '-';

// 获取被操作对象标题
const getOwnerTitle = (log) => log?.owner?.title || log?.owner?.uuid || '-';

// 获取被操作对象缩略图 key
const getOwnerIcon = (log) => log?.owner?.image?.etag || '';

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
        article.value = Number(data.article) || 0;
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
    logInitRequested = true;
    logs.value = [];
    logCursor.value = '';
    logError.value = '';
    loadLogs(null, false);
};

// 判断底部哨兵是否仍在可视范围内
const isLogLoadMoreVisible = () => {
    const root = logScrollContainer.value;
    const target = logLoadMoreRef.value;
    if (!root || !target) {
        return false;
    }
    return target.getBoundingClientRect().top <= root.getBoundingClientRect().bottom + 24;
};

// 重新挂载哨兵，保持可见时触发下一轮加载
const reobserveLogLoadMore = async () => {
    await nextTick();
    if (!logIo.value || !logLoadMoreRef.value || !logCursor.value || !isLogLoadMoreVisible()) {
        return;
    }
    logIo.value.unobserve(logLoadMoreRef.value);
    logIo.value.observe(logLoadMoreRef.value);
};

// 哨兵进入视野时加载：首屏空列表自动加载首页，其余按游标追加
const loadMoreLogsIfVisible = async () => {
    if (logLoading.value || logLoadingMore.value) {
        return;
    }
    if (!logInitRequested && logs.value.length === 0 && !logError.value) {
        logInitRequested = true;
        await loadLogs(null, false);
        if (logCursor.value) {
            await reobserveLogLoadMore();
        }
        return;
    }
    if (!logCursor.value) {
        return;
    }
    const cursor = logCursor.value;
    await loadLogs(cursor, true);
    if (!logCursor.value || logCursor.value === cursor) {
        return;
    }
    await reobserveLogLoadMore();
};

// 初始化日志观察器，哨兵进入视野时请求 index/logger
const setupLogObserver = () => {
    const root = logScrollContainer.value;
    const target = logLoadMoreRef.value;
    if (!root || !target) {
        return;
    }
    if (logIo.value && observedLogRoot !== root) {
        logIo.value.disconnect();
        logIo.value = null;
    }
    if (!logIo.value) {
        logIo.value = new IntersectionObserver((entries) => {
            if (entries.some(entry => entry.isIntersecting)) {
                loadMoreLogsIfVisible();
            }
        }, {
            root,
            rootMargin: '0px 0px 24px 0px',
            threshold: 0
        });
        observedLogRoot = root;
    }
    logIo.value.disconnect();
    logIo.value.observe(target);
};

// 销毁观察器
const destroyLogObserver = () => {
    logIo.value?.disconnect();
    logIo.value = null;
    observedLogRoot = null;
};

watch([logScrollContainer, logLoadMoreRef], () => {
    if (!logScrollContainer.value || !logLoadMoreRef.value) {
        destroyLogObserver();
        return;
    }
    setupLogObserver();
});

onMounted(() => {
    loadOverview();
});

onUnmounted(() => {
    destroyLogObserver();
});
</script>

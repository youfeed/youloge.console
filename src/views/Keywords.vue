<template>
    <div class="p-5 max-w-[1400px] mx-auto">
        <!-- 页面头部 -->
        <div class="flex justify-between items-center mb-5">
            <div>
                <h1 class="text-2xl font-semibold text-gray-800">标签管理</h1>
                <p class="text-sm text-gray-500 mt-1">开发者后台只读视图，状态变更需通过工单流程</p>
            </div>
            <span class="px-3 py-1.5 bg-blue-50 text-blue-600 rounded text-xs">只读</span>
        </div>

        <!-- 搜索栏 -->
        <div class="flex flex-wrap items-center gap-3 mb-5 bg-white p-4 rounded-lg shadow-sm">
            <input
                v-model="searchText"
                type="text"
                placeholder="搜索 UUID / 标签名..."
                class="w-1/3 min-w-48 px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
            />
            <div class="flex items-center gap-2 ml-auto">
                <button
                    v-for="option in statusOptions"
                    :key="option.value"
                    type="button"
                    @click="statusFilter = option.value"
                    :class="pillClass(option.value)"
                >
                    {{ option.label }}
                </button>
            </div>
        </div>

        <!-- 标签云 -->
        <div class="bg-white rounded-lg shadow-sm p-5">
            <div v-if="loading && keywords.length === 0" class="py-16 text-center text-sm text-gray-500">加载中...</div>
            <div v-else-if="error && keywords.length === 0" class="py-16 text-center">
                <p class="text-red-500 text-sm">{{ error }}</p>
                <button
                    @click="loadKeywords()"
                    class="mt-4 px-4 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                >
                    重新加载
                </button>
            </div>
            <template v-else>
                <div ref="cloud" class="h-[560px] overflow-auto pr-1">
                    <div class="flex flex-wrap gap-3">
                        <div
                            v-for="item in filteredList"
                            :key="item.uuid"
                            :class="[
                                'group inline-flex items-center gap-2 px-3 py-2 rounded-full text-sm border transition-colors',
                                Number(item.status) === 1
                                    ? 'bg-emerald-50 border-emerald-100 text-emerald-700 hover:bg-emerald-100'
                                    : 'bg-gray-100 border-gray-200 text-gray-500 hover:bg-gray-200'
                            ]"
                        >
                            <span class="font-medium">#{{ item.name }}</span>
                            <button
                                @click="handleDetail(item)"
                                title="查看详情"
                                class="ml-1 w-6 h-6 flex items-center justify-center rounded-full bg-white/70 hover:bg-white transition-colors"
                            >
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div v-if="filteredList.length === 0" class="py-16 text-center text-gray-400 text-sm">暂无标签</div>
                    <div v-if="loadingMore" class="py-4 text-center text-sm text-gray-500">加载中...</div>
                    <div v-else-if="nextCursor" class="py-4 text-center text-xs text-gray-400">滚动到底部加载更多</div>
                    <div v-else class="py-4 text-center text-xs text-gray-400">已加载全部数据</div>
                    <div ref="loadMoreRef" class="h-8"></div>
                </div>
                <div class="mt-3 pt-4 border-t border-gray-100 text-xs text-gray-400">共 {{ keywords.length }} 个标签</div>
            </template>
        </div>

        <!-- 详情弹窗：只读 -->
        <div
            v-if="showDetail"
            class="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]"
            @click.self="showDetail = false"
        >
            <div class="bg-white rounded-lg w-[480px] max-w-[90%] max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center px-5 py-5 border-b border-gray-100">
                    <h2 class="text-lg text-gray-800">标签详情</h2>
                    <button
                        @click="showDetail = false"
                        class="text-2xl text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        ×
                    </button>
                </div>
                <div class="px-5 py-5 space-y-3 text-sm">
                    <div class="flex items-center justify-between">
                        <span class="text-gray-400">UUID</span>
                        <span class="text-gray-700">{{ currentItem.uuid || '-' }}</span>
                    </div>
                    <div class="flex items-center justify-between">
                        <span class="text-gray-400">标签名</span>
                        <span class="text-gray-700">#{{ currentItem.name || '-' }}</span>
                    </div>
                    <div class="flex items-center justify-between">
                        <span class="text-gray-400">状态</span>
                        <span :class="getStatusClass(currentItem.status)">{{ getStatusText(currentItem.status) }}</span>
                    </div>
                    <div class="flex justify-between items-center gap-3 pt-3 border-t border-gray-100">
                        <div class="text-xs text-gray-400 leading-5">
                            <div>· 创建管理工单需要有正当理由</div>
                            <div>· 创建工单后需要多个开发者审核</div>
                        </div>
                        <button
                            v-if="Number(currentItem.status) === 1"
                            @click="openTicketFromDetail"
                            class="px-4 py-2 bg-amber-50 text-amber-600 rounded text-sm hover:bg-amber-100 transition-colors"
                        >
                            发起禁用工单
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- 禁用工单弹窗 -->
        <div
            v-if="showTicket"
            class="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]"
            @click.self="showTicket = false"
        >
            <div class="bg-white rounded-lg w-[480px] max-w-[90%] max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center px-5 py-5 border-b border-gray-100">
                    <h2 class="text-lg text-gray-800">发起禁用工单</h2>
                    <button
                        @click="showTicket = false"
                        class="text-2xl text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        ×
                    </button>
                </div>
                <form class="px-5 py-5 flex flex-col gap-4" @submit.prevent="handleTicketSubmit">
                    <div class="text-sm text-gray-600">
                        目标标签：<span class="font-medium">#{{ ticketTarget.name }}</span>
                        <span class="ml-2 text-xs text-gray-400">UUID {{ ticketTarget.uuid }}</span>
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm text-gray-700 font-medium">正当理由 *</label>
                        <textarea
                            v-model="ticketReason"
                            rows="4"
                            required
                            placeholder="请说明禁用该标签的依据..."
                            class="px-2.5 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
                        ></textarea>
                    </div>
                    <div class="text-xs text-gray-400 leading-5">
                        <div>· 创建管理工单需要有正当理由</div>
                        <div>· 创建工单后需要多个开发者审核</div>
                    </div>
                    <div class="flex justify-end gap-3 mt-2">
                        <button
                            type="button"
                            @click="showTicket = false"
                            class="px-5 py-2 bg-white text-gray-600 border border-gray-300 rounded text-sm hover:border-blue-500 hover:text-blue-500 transition-colors"
                        >
                            取消
                        </button>
                        <button
                            type="submit"
                            class="px-5 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                        >
                            提交工单
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
// 标签管理页面：接口只读展示，支持查看详情与发起禁用工单
const state = reactive({
    searchText: '',
    statusFilter: '',
    keywords: [],
    loading: false,
    loadingMore: false,
    error: '',
    nextCursor: ''
});
const { searchText, statusFilter, keywords, loading, loadingMore, error, nextCursor } = toRefs(state);

// 标签云滚动容器与底部哨兵（useTemplateRef 自动同步 DOM 引用）
const cloud = useTemplateRef('cloud');
const loadMoreRef = useTemplateRef('loadMoreRef');
const io = shallowRef(null);
let observedRoot = null;

// 状态筛选选项
const statusOptions = [
    { value: '', label: '全部' },
    { value: '1', label: '正常' },
    { value: '0', label: '禁用' }
];

// 胶囊样式
const pillClass = (value) => [
    'px-3 py-1.5 rounded-full text-xs transition-colors',
    statusFilter.value === value ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
];

// 过滤后的标签列表
const filteredList = computed(() => {
    const text = searchText.value.trim().toLowerCase();
    return keywords.value.filter(item => {
        if (text && !`${item.uuid || ''} ${item.name || ''}`.toLowerCase().includes(text)) {
            return false;
        }
        if (statusFilter.value && String(item.status) !== statusFilter.value) {
            return false;
        }
        return true;
    });
});
const detailState = reactive({
    showDetail: false,
    currentItem: {}
}), { showDetail, currentItem } = toRefs(detailState);

const ticketState = reactive({
    showTicket: false,
    target: {},
    reason: ''
}), { showTicket, ticketTarget, ticketReason } = toRefs(ticketState);

// 加载标签列表：append 为 true 时追加下一页
const loadKeywords = async (cursor = '', append = false) => {
    if (append) {
        if (loadingMore.value || !cursor) {
            return;
        }
        loadingMore.value = true;
    } else {
        loading.value = true;
        error.value = '';
    }
    try {
        const params = {};
        if (cursor) {
            params.cursor = cursor;
        }
        const result = await vipFetch('keywords/list', params);
        const list = result?.data || result || [];
        keywords.value = append ? [...keywords.value, ...list] : list;
        nextCursor.value = result?.next_cursor || '';
    } catch (err) {
        error.value = err.message || '加载失败';
        if (append) {
            useMessage?.error(error.value);
        } else {
            keywords.value = [];
            nextCursor.value = '';
        }
    } finally {
        loading.value = false;
        loadingMore.value = false;
    }
};

// 判断底部哨兵是否仍在可视范围内
const isLoadMoreVisible = () => {
    const root = cloud.value;
    const target = loadMoreRef.value;
    if (!root || !target) {
        return false;
    }
    return target.getBoundingClientRect().top <= root.getBoundingClientRect().bottom + 24;
};

// 重新挂载哨兵，保持可见时触发下一轮加载
const reobserveLoadMore = async () => {
    await nextTick();
    if (!io.value || !loadMoreRef.value || !nextCursor.value || !isLoadMoreVisible()) {
        return;
    }
    io.value.unobserve(loadMoreRef.value);
    io.value.observe(loadMoreRef.value);
};

// 按游标加载更多；追加后重新监听哨兵，直到没有游标或哨兵离开视野
const loadMoreIfVisible = async () => {
    if (loading.value || loadingMore.value || !nextCursor.value) {
        return;
    }
    const cursor = nextCursor.value;
    await loadKeywords(cursor, true);
    if (!nextCursor.value || nextCursor.value === cursor) {
        return;
    }
    await reobserveLoadMore();
};

// 初始化全局观察器 io，哨兵进入视野时请求 /keywords/list { cursor: next_cursor }
const setupLoadMoreObserver = () => {
    const root = cloud.value;
    const target = loadMoreRef.value;
    if (!root || !target) {
        return;
    }
    if (io.value && observedRoot !== root) {
        io.value.disconnect();
        io.value = null;
    }
    if (!io.value) {
        io.value = new IntersectionObserver((entries) => {
            if (entries.some(entry => entry.isIntersecting)) {
                loadMoreIfVisible();
            }
        }, {
            root,
            rootMargin: '0px 0px 24px 0px',
            threshold: 0
        });
        observedRoot = root;
        if (typeof window !== 'undefined') {
            window.io = io.value;
        }
    }
    io.value.disconnect();
    io.value.observe(target);
};

// 销毁观察器并清理全局引用
const destroyLoadMoreObserver = () => {
    const observer = io.value;
    observer?.disconnect();
    io.value = null;
    observedRoot = null;
    if (typeof window !== 'undefined' && window.io === observer) {
        delete window.io;
    }
};

watch([cloud, loadMoreRef], () => {
    if (!cloud.value || !loadMoreRef.value) {
        destroyLoadMoreObserver();
        return;
    }
    setupLoadMoreObserver();
});

// 状态文本
const getStatusText = (status) => Number(status) === 1 ? '正常' : '禁用';

// 状态背景色
const getStatusClass = (status) => Number(status) === 1
    ? 'px-2 py-1 rounded bg-emerald-50 text-emerald-600'
    : 'px-2 py-1 rounded bg-gray-100 text-gray-500';

// 查看详情
const handleDetail = (item) => {
    currentItem.value = item;
    showDetail.value = true;
};

// 发起禁用工单
const handleTicket = (item) => {
    ticketTarget.value = item;
    ticketReason.value = '';
    showTicket.value = true;
};

// 从详情弹窗发起禁用工单
const openTicketFromDetail = () => {
    handleTicket(currentItem.value);
    showDetail.value = false;
};

// 提交禁用工单
const handleTicketSubmit = async () => {
    const reason = (ticketReason.value || '').trim();
    if (!reason) {
        useMessage?.error('请填写正当理由');
        return;
    }
    try {
        await vipFetch('ticket/create', {
            subject: 'keyword',
            uuid: ticketTarget.value.uuid,
            type: 'disable',
            reason
        });
        useMessage?.success('工单已提交');
        showTicket.value = false;
    } catch (err) {
        useMessage?.error(err.message || '工单提交失败');
    }
};

onMounted(() => {
    loadKeywords();
});

onUnmounted(() => {
    destroyLoadMoreObserver();
});

defineExpose({ io });
</script>

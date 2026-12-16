<template>
    <div class="p-5 max-w-[1400px] mx-auto">
        <!-- 页面头部 -->
        <div class="flex justify-between items-center mb-5">
            <div>
                <h1 class="text-2xl font-semibold text-gray-800">文章管理</h1>
                <p class="text-sm text-gray-500 mt-1">开发者后台只读视图，内容变更需通过工单流程</p>
            </div>
            <span class="px-3 py-1.5 bg-blue-50 text-blue-600 rounded text-xs">只读</span>
        </div>

        <!-- 搜索栏 -->
        <div class="flex flex-wrap items-center gap-3 mb-5 bg-white p-4 rounded-lg shadow-sm">
            <input
                v-model="searchText"
                type="text"
                placeholder="搜索 UUID / 标题 / 账户..."
                class="w-1/3 min-w-48 px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
            />
            <div class="flex flex-wrap items-center gap-2 ml-auto">
                <button
                    v-for="option in statusOptions"
                    :key="option.value"
                    type="button"
                    @click="selectStatus(option.value)"
                    :class="pillClass(option.value)"
                >
                    {{ option.label }}
                </button>
            </div>
        </div>

        <!-- 文章列表：固定高度，滚动到底自动加载下一页 -->
        <div class="bg-white rounded-lg shadow-sm overflow-hidden">
            <div ref="tableContainer" class="h-[560px] overflow-auto">
                <table class="w-full table-fixed border-collapse">
                    <colgroup>
                        <col class="w-36" />
                        <col class="w-72" />
                        <col class="w-48" />
                        <col class="w-28" />
                        <col class="w-24" />
                        <col class="w-40" />
                        <col class="w-24" />
                    </colgroup>
                    <thead>
                        <tr class="sticky top-0 z-10 bg-gray-50">
                            <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">UUID</th>
                            <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">标题</th>
                            <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">所属账户</th>
                            <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">状态</th>
                            <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">阅读量</th>
                            <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">更新时间</th>
                            <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-if="loading && articles.length === 0">
                            <td colspan="7" class="py-16 text-center text-sm text-gray-500">加载中...</td>
                        </tr>
                        <tr v-else-if="error && articles.length === 0">
                            <td colspan="7" class="py-16 text-center">
                                <p class="text-red-500 text-sm">{{ error }}</p>
                                <button
                                    @click="reloadArticles()"
                                    class="mt-4 px-4 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                                >
                                    重新加载
                                </button>
                            </td>
                        </tr>
                        <template v-else>
                            <tr
                                v-for="item in filteredList"
                                :key="item.uuid"
                                class="hover:bg-gray-50 transition-colors"
                            >
                                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100 truncate">{{ item.uuid }}</td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <div class="flex items-center gap-2 min-w-0">
                                        <AppIcon name="article" class="text-lg text-gray-400 shrink-0" />
                                        <span class="text-sm text-gray-800 truncate">{{ getArticleTitle(item) }}</span>
                                    </div>
                                </td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <div class="flex items-center gap-2 min-w-0">
                                        <img
                                            v-if="item.account?.avatar"
                                            :src="useImage(item.account.avatar, 80)"
                                            :alt="getAccountName(item)"
                                            class="w-6 h-6 rounded-full object-cover bg-gray-100 shrink-0"
                                        />
                                        <div class="min-w-0">
                                            <div class="text-sm text-gray-800 truncate">{{ getAccountName(item) }}</div>
                                            <div class="text-xs text-gray-400 truncate">{{ item.account?.user || item.account?.mail || '-' }}</div>
                                        </div>
                                    </div>
                                </td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <span :class="getStatusClass(item)">{{ getStatusText(item) }}</span>
                                </td>
                                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100">{{ formatNumber(item.views) }}</td>
                                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100">{{ formatDate(item.updated || item.updated_at) }}</td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <button
                                        @click="handleDetail(item)"
                                        class="px-3 py-1.5 bg-blue-50 text-blue-500 rounded text-xs hover:bg-blue-100 transition-colors"
                                    >
                                        详情
                                    </button>
                                </td>
                            </tr>
                            <tr v-if="filteredList.length === 0">
                                <td colspan="7" class="py-16 text-center text-gray-400 text-sm">暂无文章</td>
                            </tr>
                        </template>
                    </tbody>
                </table>

                <!-- 游标加载状态 -->
                <div v-if="articles.length > 0 && loadingMore" class="py-4 text-center text-sm text-gray-500">加载中...</div>
                <div v-else-if="articles.length > 0 && nextCursor" class="py-4 text-center text-xs text-gray-400">滚动到底部加载更多</div>
                <div v-else-if="articles.length > 0" class="py-4 text-center text-xs text-gray-400">已加载全部数据</div>
                <div ref="loadMoreRef" class="h-8"></div>
            </div>
        </div>

        <!-- 底部状态栏 -->
        <div class="mt-5 px-4 py-3 bg-white rounded-lg shadow-sm">
            <span class="text-sm text-gray-600">已加载 {{ articles.length }} 条记录 · 游标自动加载</span>
        </div>

        <!-- 详情抽屉遮罩 -->
        <div
            class="fixed inset-0 z-[1000] bg-black/40 transition-opacity duration-300"
            :class="showDetail ? 'opacity-100' : 'opacity-0 pointer-events-none'"
            @click="showDetail = false"
        ></div>

        <!-- 详情抽屉：从右侧滑入，只读 -->
        <aside
            class="fixed right-0 top-0 bottom-0 z-[1001] w-[640px] max-w-[95%] bg-white shadow-2xl flex flex-col transition-transform duration-300"
            :class="showDetail ? 'translate-x-0' : 'translate-x-full pointer-events-none'"
            :aria-hidden="!showDetail"
        >
            <div class="flex justify-between items-center px-5 py-4 border-b border-gray-100 shrink-0">
                <div class="min-w-0">
                    <h2 class="text-lg text-gray-800">文章详情</h2>
                    <p class="text-xs text-gray-400 mt-0.5 truncate">{{ getArticleTitle(currentItem) }}</p>
                </div>
                <button
                    type="button"
                    aria-label="关闭详情"
                    @click="showDetail = false"
                    class="w-8 h-8 flex items-center justify-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                >
                    <AppIcon name="close" class="text-xl" />
                </button>
            </div>

            <div class="flex-1 overflow-y-auto">
                <div v-if="detailLoading" class="py-16 text-center text-sm text-gray-500">加载中...</div>
                <div v-else-if="detailError" class="py-16 text-center text-sm text-red-500">{{ detailError }}</div>
                <template v-else>
                    <div class="px-5 py-5 space-y-5">
                        <!-- 文章概览 -->
                        <div class="flex gap-4 p-4 bg-gray-50 rounded-lg">
                            <img
                                v-if="getPoster(currentItem)"
                                :src="useImage(getPoster(currentItem), 150)"
                                :alt="getArticleTitle(currentItem)"
                                class="w-24 h-24 rounded object-cover bg-white shrink-0"
                            />
                            <div v-else class="w-24 h-24 rounded bg-white flex items-center justify-center shrink-0">
                                <AppIcon name="article" class="text-3xl text-gray-300" />
                            </div>
                            <div class="min-w-0">
                                <div class="font-medium text-gray-800 truncate">{{ getArticleTitle(currentItem) }}</div>
                                <div class="mt-1 text-xs text-gray-500 line-clamp-3">{{ currentItem.description || '暂无描述' }}</div>
                                <div class="mt-2" :class="getStatusClass(currentItem)">{{ getStatusText(currentItem) }}</div>
                            </div>
                        </div>

                        <!-- 基本信息 -->
                        <section>
                            <h3 class="text-sm font-medium text-gray-700 mb-3">基本信息</h3>
                            <div class="grid grid-cols-[90px_1fr] gap-y-2 text-sm">
                                <span class="text-gray-400">UUID</span>
                                <span class="text-gray-700">{{ currentItem.uuid || '-' }}</span>
                                <span class="text-gray-400">标题</span>
                                <span class="text-gray-700">{{ getArticleTitle(currentItem) }}</span>
                                <span class="text-gray-400">描述</span>
                                <span class="text-gray-700 whitespace-pre-wrap">{{ currentItem.description || '-' }}</span>
                                <span class="text-gray-400">创建时间</span>
                                <span class="text-gray-700">{{ formatTime(currentItem.created) }}</span>
                                <span class="text-gray-400">更新时间</span>
                                <span class="text-gray-700">{{ formatTime(currentItem.updated || currentItem.updated_at) }}</span>
                            </div>
                        </section>

                        <!-- 统计数据 -->
                        <section v-if="statList.length" class="pt-4 border-t border-gray-100">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">统计数据</h3>
                            <div class="grid grid-cols-3 gap-3">
                                <div
                                    v-for="stat in statList"
                                    :key="stat.key"
                                    class="bg-gray-50 rounded px-3 py-2"
                                >
                                    <div class="text-xs text-gray-400">{{ stat.label }}</div>
                                    <div class="text-sm text-gray-800 mt-1">{{ stat.value }}</div>
                                </div>
                            </div>
                        </section>

                        <!-- 关键词 -->
                        <section v-if="keywordList.length" class="pt-4 border-t border-gray-100">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">关键词</h3>
                            <div class="flex flex-wrap gap-2">
                                <span
                                    v-for="keyword in keywordList"
                                    :key="keyword.uuid || keyword.name"
                                    class="px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 text-xs"
                                >
                                    #{{ keyword.name }}
                                </span>
                            </div>
                        </section>

                        <!-- 正文 -->
                        <section v-if="getContentUrl(currentItem)" class="pt-4 border-t border-gray-100">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">正文</h3>
                            <div v-if="detailContentLoading" class="py-6 text-center text-xs text-gray-400">正文加载中...</div>
                            <div v-else-if="detailContentError" class="py-6 text-center text-xs text-red-500">{{ detailContentError }}</div>
                            <pre v-else-if="detailContentText" class="text-sm text-gray-700 whitespace-pre-wrap break-all" v-html="detailContentText"></pre>
                            <div v-else class="py-6 text-center text-xs text-gray-400">暂无正文</div>
                        </section>

                        <!-- 所属账户 -->
                        <section class="pt-4 border-t border-gray-100">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">所属账户</h3>
                            <div class="flex items-center gap-3">
                                <img
                                    v-if="currentItem.account?.avatar"
                                    :src="useImage(currentItem.account.avatar, 80)"
                                    :alt="getAccountName(currentItem)"
                                    class="w-12 h-12 rounded-full object-cover bg-gray-100"
                                />
                                <div class="min-w-0">
                                    <div class="text-sm text-gray-800 truncate">{{ getAccountName(currentItem) }}</div>
                                    <div class="text-xs text-gray-400 truncate">{{ currentItem.account?.mail || '-' }}</div>
                                </div>
                            </div>
                            <div class="grid grid-cols-[90px_1fr] gap-y-2 text-sm mt-3">
                                <span class="text-gray-400">账户 UUID</span>
                                <span class="text-gray-700">{{ currentItem.account?.uuid || '-' }}</span>
                                <span class="text-gray-400">用户名</span>
                                <span class="text-gray-700">{{ currentItem.account?.user || '-' }}</span>
                                <span class="text-gray-400">邮箱</span>
                                <span class="text-gray-700 truncate">{{ currentItem.account?.mail || '-' }}</span>
                                <span class="text-gray-400">注册时间</span>
                                <span class="text-gray-700">{{ formatTime(currentItem.account?.created) }}</span>
                            </div>
                        </section>

                        <!-- 元数据 -->
                        <section v-if="metadataList.length" class="pt-4 border-t border-gray-100">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">元数据</h3>
                            <div class="grid grid-cols-2 gap-3">
                                <div
                                    v-for="meta in metadataList"
                                    :key="meta.key"
                                    class="bg-gray-50 rounded px-3 py-2"
                                >
                                    <div class="text-xs text-gray-400">{{ meta.key }}</div>
                                    <div class="text-sm text-gray-700 mt-1">{{ meta.value }}</div>
                                </div>
                            </div>
                        </section>

                        <!-- 操作日志 -->
                        <section class="pt-4 border-t border-gray-100">
                            <div class="flex items-center justify-between mb-3">
                                <h3 class="text-sm font-medium text-gray-700">操作日志</h3>
                                <button
                                    @click="loadDetailLogs(currentItem.uuid)"
                                    class="text-xs text-blue-500 hover:text-blue-600"
                                >
                                    刷新
                                </button>
                            </div>
                            <div v-if="detailLogsLoading" class="py-8 text-center text-xs text-gray-400">加载中...</div>
                            <div v-else-if="logList.length === 0" class="py-8 text-center text-xs text-gray-400">暂无日志</div>
                            <div v-else class="space-y-2">
                                <div
                                    v-for="(log, index) in logList"
                                    :key="log.id || index"
                                    class="bg-gray-50 rounded px-3 py-2"
                                >
                                    <div class="flex justify-between text-xs text-gray-400">
                                        <span>{{ formatTime(log.created || log.time) }}</span>
                                        <span>{{ log.operator || log.user || '-' }}</span>
                                    </div>
                                    <div class="mt-1 text-sm text-gray-700">{{ getLogText(log) }}</div>
                                    <div v-if="log.remark" class="mt-1 text-xs text-gray-400">备注：{{ log.remark }}</div>
                                </div>
                            </div>
                        </section>
                    </div>
                </template>
            </div>

            <!-- 底部：工单入口 -->
            <div class="px-5 py-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center gap-3 shrink-0">
                <div class="text-xs text-gray-400 leading-5">
                    <div>· 创建管理工单需要有正当理由</div>
                    <div>· 创建工单后需要多个开发者审核</div>
                </div>
                <button
                    v-if="isPublished(currentItem)"
                    @click="openTicketFromDetail"
                    class="px-4 py-2 bg-amber-50 text-amber-600 rounded text-sm hover:bg-amber-100 transition-colors shrink-0"
                >
                    发起下架工单
                </button>
            </div>
        </aside>

        <!-- 下架工单弹窗 -->
        <div
            v-if="showTicket"
            class="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]"
            @click.self="showTicket = false"
        >
            <div class="bg-white rounded-lg w-[480px] max-w-[90%] max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center px-5 py-5 border-b border-gray-100">
                    <h2 class="text-lg text-gray-800">发起下架工单</h2>
                    <button
                        type="button"
                        @click="showTicket = false"
                        class="text-2xl text-gray-400 hover:text-gray-600"
                    >
                        ×
                    </button>
                </div>
                <form class="px-5 py-5 flex flex-col gap-4" @submit.prevent="submitTicket">
                    <div class="text-sm text-gray-600">
                        目标文章：<span class="font-medium">{{ getArticleTitle(ticketTarget) }}</span>
                        <span class="ml-2 text-xs text-gray-400">UUID {{ ticketTarget.uuid }}</span>
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm text-gray-700 font-medium">正当理由 *</label>
                        <textarea
                            v-model="ticketReason"
                            rows="4"
                            required
                            placeholder="请说明下架该文章的依据..."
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
// 文章管理页面：按真实接口结构只读展示，详情从右侧抽屉加载并支持工单
const state = reactive({
    searchText: '',
    statusFilter: null,
    articles: [],
    loading: false,
    loadingMore: false,
    error: '',
    nextCursor: ''
});
const { searchText, statusFilter, articles, loading, loadingMore, error, nextCursor } = toRefs(state);

// 每页请求条数
const pageSize = 20;

// 文章列表滚动容器与底部哨兵
const tableContainer = useTemplateRef('tableContainer');
const loadMoreRef = useTemplateRef('loadMoreRef');
const io = shallowRef(null);
let observedRoot = null;

// 状态筛选选项：数字状态码来自文章接口
const statusOptions = [
    { value: null, label: '全部' },
    { value: 0, label: '草稿' },
    { value: 1, label: '已发布' },
    { value: 10, label: '一审' },
    { value: 20, label: '二审' },
    { value: 30, label: '三审' },
    { value: 3, label: '驳回' },
    { value: 4, label: '撤回' },
    { value: 5, label: '删除' }
];

// 状态文本映射
const statusMap = {
    0: '草稿',
    1: '已发布',
    3: '驳回',
    4: '撤回',
    5: '删除',
    10: '一审中',
    20: '二审中',
    30: '三审中'
};

// 胶囊样式
const pillClass = (value) => [
    'px-3 py-1.5 rounded-full text-xs transition-colors',
    statusFilter.value === value ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
];

// 获取文章标题
const getArticleTitle = (item) => item?.title || '-';

// 获取账户名称
const getAccountName = (item) => item?.account?.name || item?.account?.user || '-';

// 获取封面图地址键
const getPoster = (item) => item?.poster || item?.image?.etag || '';

// 状态文本
const getStatusText = (item) => {
    const status = Number(item?.status);
    return statusMap[status] || item?.status_text || '未知';
};

// 状态样式
const getStatusClass = (item) => {
    const status = Number(item?.status);
    if (status === 1) {
        return 'px-2 py-1 rounded text-xs bg-emerald-50 text-emerald-600';
    }
    if ([10, 20, 30].includes(status)) {
        return 'px-2 py-1 rounded text-xs bg-amber-50 text-amber-600';
    }
    if ([3, 4, 5].includes(status)) {
        return 'px-2 py-1 rounded text-xs bg-rose-50 text-rose-600';
    }
    return 'px-2 py-1 rounded text-xs bg-gray-100 text-gray-500';
};

// 判断是否已发布
const isPublished = (item) => Number(item?.status) === 1;

// 格式化阅读量
const formatNumber = (num) => {
    const value = Number(num) || 0;
    return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value);
};

// 格式化日期
const formatDate = (date) => {
    if (!date) {
        return '-';
    }
    return new Date(String(date).replace(' ', 'T')).toLocaleDateString('zh-CN');
};

// 格式化时间
const formatTime = (value) => {
    if (!value) {
        return '-';
    }
    return new Date(String(value).replace(' ', 'T')).toLocaleString('zh-CN', { hour12: false });
};

// 正文内容地址
const getContentUrl = (item) => {
    const value = typeof item?.content === 'string' ? item.content.trim() : '';
    return /^https?:\/\//i.test(value) ? value : '';
};

// 过滤后的文章列表
const filteredList = computed(() => {
    const text = searchText.value.trim().toLowerCase();
    return articles.value.filter(item => {
        const keyword = [
            item.uuid,
            item.title,
            item.description,
            item.account?.name,
            item.account?.user,
            item.account?.mail
        ].filter(value => value !== null && value !== undefined).join(' ').toLowerCase();
        return !text || keyword.includes(text);
    });
});

// 归一化列表数据，兼容 data / list / articles 或直接数组
const normalizeList = (result) => {
    const payload = result?.data ?? result?.list ?? result?.articles ?? result ?? [];
    return Array.isArray(payload) ? payload : [];
};

// 切换状态：重置游标后从第一页重新请求
const selectStatus = (value) => {
    statusFilter.value = value;
    reloadArticles();
};

// 重置列表并重新加载第一页
const reloadArticles = () => {
    articles.value = [];
    nextCursor.value = '';
    error.value = '';
    loadArticles(null, false);
    nextTick(() => tableContainer.value?.scrollTo({ top: 0 }));
};

// 加载文章列表：append 为 true 时追加下一页
const loadArticles = async (cursor = null, append = false) => {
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
        const params = { status: statusFilter.value, cursor, limit: pageSize };
        const result = await vipFetch('article/list', params);
        const list = normalizeList(result);
        articles.value = append ? [...articles.value, ...list] : list;
        nextCursor.value = result?.next_cursor || '';
    } catch (err) {
        error.value = err?.message || '加载失败';
        if (append) {
            useMessage?.error(error.value);
        } else {
            articles.value = [];
            nextCursor.value = '';
        }
    } finally {
        loading.value = false;
        loadingMore.value = false;
    }
};

// 判断底部哨兵是否仍在可视范围内
const isLoadMoreVisible = () => {
    const root = tableContainer.value;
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
    await loadArticles(cursor, true);
    if (!nextCursor.value || nextCursor.value === cursor) {
        return;
    }
    await reobserveLoadMore();
};

// 初始化全局观察器 io，哨兵进入视野时请求 /article/list { cursor: next_cursor }
const setupLoadMoreObserver = () => {
    const root = tableContainer.value;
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

watch([tableContainer, loadMoreRef], () => {
    if (!tableContainer.value || !loadMoreRef.value) {
        destroyLoadMoreObserver();
        return;
    }
    setupLoadMoreObserver();
});

const detailState = reactive({
    showDetail: false,
    currentItem: {},
    meta: {},
    loading: false,
    error: '',
    logs: [],
    logsLoading: false,
    contentText: '',
    contentLoading: false,
    contentError: ''
}), {
    showDetail,
    currentItem,
    loading: detailLoading,
    error: detailError,
    logs: detailLogs,
    logsLoading: detailLogsLoading,
    contentText: detailContentText,
    contentLoading: detailContentLoading,
    contentError: detailContentError
} = toRefs(detailState);

const ticketState = reactive({
    showTicket: false,
    target: {},
    reason: ''
}), {
    showTicket,
    target: ticketTarget,
    reason: ticketReason
} = toRefs(ticketState);

// 统计字段中文映射
const statLabelMap = {
    views: '浏览数',
    likes: '点赞数',
    likes_count: '点赞数',
    discuss: '讨论数',
    discuss_count: '讨论数',
    reply: '回复数',
    share: '分享数',
    picks: '收藏数'
};

// 统计卡片列表：合并详情顶层字段、stat 对象与 metadata
const statList = computed(() => {
    const stat = { ...(detailState.currentItem?.stat || {}) };
    ['views', 'likes', 'likes_count', 'discuss', 'discuss_count', 'reply', 'share', 'picks'].forEach(key => {
        if (detailState.currentItem?.[key] !== undefined) {
            stat[key] = detailState.currentItem[key];
        }
    });
    Object.assign(stat, detailState.meta || {});
    return Object.entries(stat)
        .filter(([, value]) => value !== null && typeof value !== 'object')
        .map(([key, value]) => ({ key, label: statLabelMap[key] || key, value }));
});

// 元数据卡片列表
const metadataList = computed(() => Object.entries(detailState.currentItem?.metadata || {})
    .filter(([, value]) => value !== null && typeof value !== 'object')
    .map(([key, value]) => ({ key, value })));

// 关键词列表：兼容字符串数组与对象数组
const keywordList = computed(() => {
    const list = Array.isArray(detailState.currentItem?.keywords) ? detailState.currentItem.keywords : [];
    return list
        .map(item => typeof item === 'string' ? { name: item } : (item || {}))
        .filter(item => item.name);
});

// 操作日志列表
const logList = computed(() => Array.isArray(detailState.logs) ? detailState.logs : []);

// 操作日志文本：优先展示变更字段
const getLogText = (log) => {
    if (log?.field) {
        return `${log.field}：${log.oldest ?? '-'} → ${log.latest ?? '-'}`;
    }
    return log?.action || log?.detail || log?.remark || '-';
};

// 归一化详情数据：优先使用 info / article 字段
const normalizeDetail = (result) => {
    const payload = result?.data || result || {};
    if (payload.info && typeof payload.info === 'object') {
        return payload.info;
    }
    if (payload.article && typeof payload.article === 'object') {
        return payload.article;
    }
    return payload;
};

// 加载正文文本：content 是正文 URL，直接 fetch 后渲染纯文本
const loadArticleContent = async (content) => {
    const url = getContentUrl({ content });
    detailContentText.value = '';
    detailContentError.value = '';
    if (!url) {
        return;
    }
    detailContentLoading.value = true;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`正文加载失败：${response.status}`);
        }
        detailContentText.value = await response.text();
    } catch (err) {
        detailContentError.value = err?.message || '正文加载失败';
    } finally {
        detailContentLoading.value = false;
    }
};

// 加载文章操作日志
const loadDetailLogs = async (uuid) => {
    if (!uuid) {
        return;
    }
    detailLogsLoading.value = true;
    try {
        const result = await vipFetch('article/logger', { mode: 'article', uuid });
        detailLogs.value = normalizeList(result);
    } catch (err) {
        detailLogs.value = [];
    } finally {
        detailLogsLoading.value = false;
    }
};

// 加载文章详情并打开右侧抽屉
const fetchArticleInfo = async (payload) => {
    detailLoading.value = true;
    detailError.value = '';
    currentItem.value = {};
    detailState.meta = {};
    detailLogs.value = [];
    detailContentText.value = '';
    detailContentError.value = '';
    detailContentLoading.value = false;
    showDetail.value = true;
    try {
        const result = await vipFetch('article/info', payload);
        currentItem.value = normalizeDetail(result);
        detailState.meta = result?.metadata || {};
        if (!currentItem.value || Object.keys(currentItem.value).length === 0) {
            detailError.value = '未查询到文章信息';
        } else {
            loadDetailLogs(currentItem.value.uuid);
            loadArticleContent(currentItem.value.content);
        }
    } catch (err) {
        detailError.value = err?.message || '详情加载失败';
    } finally {
        detailLoading.value = false;
    }
};

// 列表行查看详情
const handleDetail = (item) => fetchArticleInfo({ uuid: item.uuid });

// 发起下架工单
const handleTicket = (item) => {
    ticketTarget.value = item || {};
    ticketReason.value = '';
    showTicket.value = true;
};

// 从详情抽屉发起下架工单
const openTicketFromDetail = () => {
    handleTicket(currentItem.value);
    showDetail.value = false;
};

// 提交下架工单
const submitTicket = async () => {
    const reason = ticketReason.value.trim();
    if (!reason) {
        useMessage?.error('请填写正当理由');
        return;
    }
    try {
        await vipFetch('ticket/create', {
            subject: 'article',
            uuid: ticketTarget.value.uuid,
            type: 'disable',
            reason
        });
        useMessage?.success('工单已提交，等待其他开发者审核');
        showTicket.value = false;
    } catch (err) {
        useMessage?.error(err?.message || '工单提交失败');
    }
};

onMounted(() => {
    loadArticles(null, false);
});

defineExpose({ io });
</script>

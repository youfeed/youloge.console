<template>
    <div class="p-5 max-w-[1400px] mx-auto">
        <!-- 页面头部 -->
        <div class="flex justify-between items-center mb-5">
            <div>
                <h1 class="text-2xl font-semibold text-gray-800">视频管理</h1>
                <p class="text-sm text-gray-500 mt-1">开发者后台只读视图，内容变更需通过工单流程</p>
            </div>
            <span class="px-3 py-1.5 bg-blue-50 text-blue-600 rounded text-xs">只读</span>
        </div>

        <!-- 搜索栏 -->
        <div class="flex flex-wrap items-center gap-3 mb-5 bg-white p-4 rounded-lg shadow-sm">
            <input v-model="searchText" type="text" placeholder="搜索 UUID / 标题 / 账户..."
                class="w-1/3 min-w-48 px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm" />
            <div class="flex items-center gap-2 ml-auto">
                <button v-for="option in statusOptions" :key="option.value" type="button"
                    @click="selectStatus(option.value)" :class="pillClass(option.value)">
                    {{ option.label }}
                </button>
            </div>
        </div>

        <!-- 视频列表：固定高度，滚动到底自动加载下一页 -->
        <div class="bg-white rounded-lg shadow-sm overflow-hidden">
            <div ref="tableContainer" class="h-[560px] overflow-auto">
                <table class="w-full table-fixed border-collapse">
                    <colgroup>
                        <col class="w-32" />
                        <col class="w-64" />
                        <col class="w-48" />
                        <col class="w-24" />
                        <col class="w-20" />
                        <col class="w-24" />
                        <col class="w-40" />
                        <col class="w-24" />
                    </colgroup>
                    <thead>
                        <tr class="sticky top-0 z-10 bg-gray-50">
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                UUID</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                标题</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                所属账户</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                状态</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                时长</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                浏览数</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                更新时间</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-if="loading && videos.length === 0">
                            <td colspan="8" class="py-16 text-center text-sm text-gray-500">加载中...</td>
                        </tr>
                        <tr v-else-if="error && videos.length === 0">
                            <td colspan="8" class="py-16 text-center">
                                <p class="text-red-500 text-sm">{{ error }}</p>
                                <button @click="reloadVideos()"
                                    class="mt-4 px-4 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors">
                                    重新加载
                                </button>
                            </td>
                        </tr>
                        <template v-else>
                            <tr v-for="item in filteredList" :key="item.uuid"
                                class="hover:bg-gray-50 transition-colors">
                                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100 truncate">{{
                                    item.uuid }}</td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <div class="flex items-center gap-3 min-w-0">
                                        <img v-if="getPoster(item)" :src="useImage(getPoster(item), 80)"
                                            :alt="getTitle(item)"
                                            class="w-10 h-10 rounded object-cover bg-gray-100 shrink-0" />
                                        <span v-else
                                            class="w-10 h-10 rounded bg-gray-100 flex items-center justify-center shrink-0">
                                            <AppIcon name="movie" class="text-lg text-gray-400" />
                                        </span>
                                        <span class="text-sm text-gray-800 truncate">{{ getTitle(item) }}</span>
                                    </div>
                                </td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <div class="flex items-center gap-2 min-w-0">
                                        <img v-if="item.account?.avatar" :src="useImage(item.account.avatar, 80)"
                                            :alt="getAccountName(item)"
                                            class="w-6 h-6 rounded-full object-cover bg-gray-100 shrink-0" />
                                        <div class="min-w-0">
                                            <div class="text-sm text-gray-800 truncate">{{ getAccountName(item) }}</div>
                                            <div class="text-xs text-gray-400 truncate">{{ item.account?.user ||
                                                item.account?.mail || '-' }}</div>
                                        </div>
                                    </div>
                                </td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <span :class="getStatusClass(item)">{{ getStatusText(item) }}</span>
                                </td>
                                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100">{{
                                    getDuration(item) }}</td>
                                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100">{{
                                    formatNumber(getViews(item)) }}</td>
                                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100">{{
                                    formatTime(item.updated) }}</td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <button @click="handleDetail(item)"
                                        class="px-3 py-1.5 bg-blue-50 text-blue-500 rounded text-xs hover:bg-blue-100 transition-colors">
                                        详情
                                    </button>
                                </td>
                            </tr>
                            <tr v-if="filteredList.length === 0">
                                <td colspan="8" class="py-16 text-center text-gray-400 text-sm">暂无视频</td>
                            </tr>
                        </template>
                    </tbody>
                </table>

                <!-- 游标加载状态 -->
                <div v-if="videos.length > 0 && loadingMore" class="py-4 text-center text-sm text-gray-500">加载中...</div>
                <div v-else-if="videos.length > 0 && nextCursor" class="py-4 text-center text-xs text-gray-400">
                    滚动到底部加载更多</div>
                <div v-else-if="videos.length > 0" class="py-4 text-center text-xs text-gray-400">已加载全部数据</div>
                <div ref="loadMoreRef" class="h-8"></div>
            </div>
        </div>

        <!-- 底部状态栏 -->
        <div class="mt-5 px-4 py-3 bg-white rounded-lg shadow-sm">
            <span class="text-sm text-gray-600">已加载 {{ videos.length }} 条记录 · 游标自动加载</span>
        </div>

        <!-- 详情抽屉遮罩 -->
        <div class="fixed inset-0 z-[1000] bg-black/40 transition-opacity duration-300"
            :class="showDetail ? 'opacity-100' : 'opacity-0 pointer-events-none'" @click="showDetail = false"></div>

        <!-- 详情抽屉：从右侧滑入，只读 -->
        <aside
            class="fixed right-0 top-0 bottom-0 z-[1001] w-[640px] max-w-[95%] bg-white shadow-2xl flex flex-col transition-transform duration-300"
            :class="showDetail ? 'translate-x-0' : 'translate-x-full pointer-events-none'" :aria-hidden="!showDetail">
            <div class="flex justify-between items-center px-5 py-4 border-b border-gray-100 shrink-0">
                <div class="min-w-0">
                    <h2 class="text-lg text-gray-800">视频详情</h2>
                    <p class="text-xs text-gray-400 mt-0.5 truncate">{{ getTitle(currentItem) }}</p>
                </div>
                <button type="button" aria-label="关闭详情" @click="showDetail = false"
                    class="w-8 h-8 flex items-center justify-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                    <AppIcon name="close" class="text-xl" />
                </button>
            </div>

            <div class="flex-1 overflow-y-auto">
                <div v-if="detailLoading" class="py-16 text-center text-sm text-gray-500">加载中...</div>
                <div v-else-if="detailError" class="py-16 text-center text-sm text-red-500">{{ detailError }}</div>
                <template v-else>
                    <div class="px-5 py-5 space-y-5">
                        <!-- 视频概览 -->
                        <div class="flex gap-4 p-4 bg-gray-50 rounded-lg">
                            <img v-if="getPoster(currentItem)" :src="useImage(getPoster(currentItem), 150)"
                                :alt="getTitle(currentItem)" class="w-24 h-24 rounded object-cover bg-white shrink-0" />
                            <div v-else class="w-24 h-24 rounded bg-white flex items-center justify-center shrink-0">
                                <AppIcon name="movie" class="text-3xl text-gray-300" />
                            </div>
                            <div class="min-w-0">
                                <div class="font-medium text-gray-800 truncate">{{ getTitle(currentItem) }}</div>
                                <div class="mt-1 text-xs text-gray-500 line-clamp-3">{{ currentItem.description ||
                                    '暂无描述' }}</div>
                                <div class="mt-2" :class="getStatusClass(currentItem)">{{ getStatusText(currentItem) }}
                                </div>
                            </div>
                        </div>

                        <!-- 基本信息 -->
                        <section>
                            <h3 class="text-sm font-medium text-gray-700 mb-3">基本信息</h3>
                            <div class="grid grid-cols-[90px_1fr] gap-y-2 text-sm">
                                <span class="text-gray-400">UUID</span>
                                <span class="text-gray-700">{{ currentItem.uuid || '-' }}</span>
                                <span class="text-gray-400">标题</span>
                                <span class="text-gray-700">{{ getTitle(currentItem) }}</span>
                                <span class="text-gray-400">描述</span>
                                <span class="text-gray-700 whitespace-pre-wrap">{{ currentItem.description || '-'
                                    }}</span>
                                <span class="text-gray-400">状态</span>
                                <span class="text-gray-700">{{ getStatusText(currentItem) }}</span>
                                <span class="text-gray-400">创建时间</span>
                                <span class="text-gray-700">{{ formatTime(currentItem.created) }}</span>
                                <span class="text-gray-400">更新时间</span>
                                <span class="text-gray-700">{{ formatTime(currentItem.updated) }}</span>
                            </div>
                        </section>

                        <!-- 媒体信息 -->
                        <section class="pt-4 border-t border-gray-100">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">媒体信息</h3>
                            <div class="grid grid-cols-[90px_1fr] gap-y-2 text-sm">
                                <span class="text-gray-400">MIME</span>
                                <span class="text-gray-700">{{ currentItem.mime || '-' }}</span>
                                <span class="text-gray-400">扩展名</span>
                                <span class="text-gray-700">{{ currentItem.kind || '-' }}</span>
                                <span class="text-gray-400">时长</span>
                                <span class="text-gray-700">{{ getDuration(currentItem) }}</span>
                                <span class="text-gray-400">大小</span>
                                <span class="text-gray-700">{{ formatSize(currentItem.size) }}</span>
                                <span class="text-gray-400">ETag</span>
                                <span class="text-gray-700 break-all">{{ getEtag(currentItem) || '-' }}</span>
                            </div>
                        </section>

                        <!-- 统计数据 -->
                        <section v-if="statList.length" class="pt-4 border-t border-gray-100">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">统计数据</h3>
                            <div class="grid grid-cols-3 gap-3">
                                <div v-for="stat in statList" :key="stat.key" class="bg-gray-50 rounded px-3 py-2">
                                    <div class="text-xs text-gray-400">{{ stat.label }}</div>
                                    <div class="text-sm text-gray-800 mt-1">{{ stat.value }}</div>
                                </div>
                            </div>
                        </section>

                        <!-- 所属账户 -->
                        <section class="pt-4 border-t border-gray-100">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">所属账户</h3>
                            <div class="flex items-center gap-3">
                                <img v-if="currentItem.account?.avatar" :src="useImage(currentItem.account.avatar, 80)"
                                    :alt="getAccountName(currentItem)"
                                    class="w-12 h-12 rounded-full object-cover bg-gray-100" />
                                <div class="min-w-0">
                                    <div class="text-sm text-gray-800 truncate">{{ getAccountName(currentItem) }}</div>
                                    <div class="text-xs text-gray-400 truncate">{{ currentItem.account?.mail || '-' }}
                                    </div>
                                </div>
                            </div>
                            <div class="grid grid-cols-[90px_1fr] gap-y-2 text-sm mt-3">
                                <span class="text-gray-400">账户 UUID</span>
                                <span class="text-gray-700">{{ currentItem.account?.uuid || '-' }}</span>
                                <span class="text-gray-400">用户名</span>
                                <span class="text-gray-700">{{ currentItem.account?.user || '-' }}</span>
                                <span class="text-gray-400">邮箱</span>
                                <span class="text-gray-700 truncate">{{ currentItem.account?.mail || '-' }}</span>
                            </div>
                        </section>

                        <!-- 元数据 -->
                        <section v-if="metadataList.length" class="pt-4 border-t border-gray-100">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">元数据</h3>
                            <div class="grid grid-cols-2 gap-3">
                                <div v-for="meta in metadataList" :key="meta.key" class="bg-gray-50 rounded px-3 py-2">
                                    <div class="text-xs text-gray-400">{{ meta.key }}</div>
                                    <div class="text-sm text-gray-700 mt-1">{{ meta.value }}</div>
                                </div>
                            </div>
                        </section>

                        <!-- 操作日志 -->
                        <section class="pt-4 border-t border-gray-100">
                            <div class="flex items-center justify-between mb-3">
                                <h3 class="text-sm font-medium text-gray-700">操作日志</h3>
                                <button @click="loadDetailLogs(currentItem.uuid)"
                                    class="text-xs text-blue-500 hover:text-blue-600">
                                    刷新
                                </button>
                            </div>
                            <div v-if="detailLogsLoading" class="py-8 text-center text-xs text-gray-400">加载中...</div>
                            <div v-else-if="logList.length === 0" class="py-8 text-center text-xs text-gray-400">暂无日志
                            </div>
                            <div v-else class="space-y-2">
                                <div v-for="(log, index) in logList" :key="log.id || index"
                                    class="bg-gray-50 rounded px-3 py-2">
                                    <div class="flex justify-between text-xs text-gray-400">
                                        <span>{{ formatTime(log.created || log.time) }}</span>
                                        <span>{{ log.operator || log.user || '-' }}</span>
                                    </div>
                                    <div class="mt-1 text-sm text-gray-700">{{ getLogText(log) }}</div>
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
                <button v-if="isNormal(currentItem)" @click="openTicketFromDetail"
                    class="px-4 py-2 bg-amber-50 text-amber-600 rounded text-sm hover:bg-amber-100 transition-colors shrink-0">
                    发起下架工单
                </button>
            </div>
        </aside>

        <!-- 下架工单弹窗 -->
        <div v-if="showTicket" class="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]"
            @click.self="showTicket = false">
            <div class="bg-white rounded-lg w-[480px] max-w-[90%] max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center px-5 py-5 border-b border-gray-100">
                    <h2 class="text-lg text-gray-800">发起下架工单</h2>
                    <button @click="showTicket = false"
                        class="text-2xl text-gray-400 hover:text-gray-600 transition-colors">
                        ×
                    </button>
                </div>
                <form class="px-5 py-5 flex flex-col gap-4" @submit.prevent="handleTicketSubmit">
                    <div class="text-sm text-gray-600">
                        目标视频：<span class="font-medium">{{ getTitle(ticketTarget) }}</span>
                        <span class="ml-2 text-xs text-gray-400">UUID {{ ticketTarget.uuid }}</span>
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm text-gray-700 font-medium">正当理由 *</label>
                        <textarea v-model="ticketReason" rows="4" required placeholder="请说明下架该视频的依据..."
                            class="px-2.5 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"></textarea>
                    </div>
                    <div class="text-xs text-gray-400 leading-5">
                        <div>· 创建管理工单需要有正当理由</div>
                        <div>· 创建工单后需要多个开发者审核</div>
                    </div>
                    <div class="flex justify-end gap-3 mt-2">
                        <button type="button" @click="showTicket = false"
                            class="px-5 py-2 bg-white text-gray-600 border border-gray-300 rounded text-sm hover:border-blue-500 hover:text-blue-500 transition-colors">
                            取消
                        </button>
                        <button type="submit"
                            class="px-5 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors">
                            提交工单
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
// 视频管理页面：按真实接口结构只读展示，详情从右侧抽屉加载并支持工单
const state = reactive({
    searchText: '',
    statusFilter: null,
    videos: [],
    loading: false,
    loadingMore: false,
    error: '',
    nextCursor: ''
});
const { searchText, statusFilter, videos, loading, loadingMore, error, nextCursor } = toRefs(state);

// 每页请求条数
const pageSize = 20;

// 视频列表滚动容器与底部哨兵
const tableContainer = useTemplateRef('tableContainer');
const loadMoreRef = useTemplateRef('loadMoreRef');
const io = shallowRef(null);
let observedRoot = null;

// 状态筛选选项：null 全部，1 正常，0 停用，2 归档
const statusOptions = [
    { value: null, label: '全部' },
    { value: 1, label: '正常' },
    { value: 0, label: '停用' },
    { value: 2, label: '归档' }
];

// 胶囊样式
const pillClass = (value) => [
    'px-3 py-1.5 rounded-full text-xs transition-colors',
    statusFilter.value === value ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
];

// 视频标题
const getTitle = (item) => item?.title || item?.name || '-';

// 所属账户名
const getAccountName = (item) => item?.account?.name || item?.account?.user || '-';

// 从 meta 中读取指定键，兼容对象与数组结构
const getMetaValue = (item, key) => {
    const meta = item?.meta;
    if (Array.isArray(meta)) {
        const entry = meta.find(value => value && typeof value === 'object' && (value.key === key || value.name === key));
        return entry?.value ?? entry?.[key];
    }
    return meta?.[key];
};

// 获取封面图地址键：优先 poster，其次关联图片，最后取 meta.poster
const getPoster = (item) => item?.poster || item?.image?.etag || getMetaValue(item, 'poster') || '';

// 获取 ETag
const getEtag = (item) => item?.etag || '';

// 格式化时长：秒数转 mm:ss 或 hh:mm:ss
const formatDuration = (value) => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }
    const seconds = Number(value);
    if (Number.isNaN(seconds)) {
        return String(value);
    }
    const total = Math.max(0, Math.floor(seconds));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    const pad = (number) => String(number).padStart(2, '0');
    return hours > 0 ? `${hours}:${pad(minutes)}:${pad(secs)}` : `${minutes}:${pad(secs)}`;
};

// 获取视频时长
const getDuration = (item) => formatDuration(item?.duration ?? getMetaValue(item, 'duration') ?? getMetaValue(item, 'length'));

// 获取浏览数
const getViews = (item) => item?.views ?? item?.view_count ?? item?.play_count ?? 0;

// 格式化数字
const formatNumber = (value) => {
    const number = Number(value);
    return Number.isNaN(number) ? '-' : number.toLocaleString('zh-CN');
};

// 格式化文件大小
const formatSize = (bytes) => {
    const size = Number(bytes) || 0;
    if (size === 0) {
        return '0 B';
    }
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const index = Math.floor(Math.log(size) / Math.log(1024));
    return `${Math.round(size / Math.pow(1024, index) * 100) / 100} ${units[index]}`;
};

// 过滤后的视频列表
const filteredList = computed(() => {
    const text = searchText.value.trim().toLowerCase();
    return videos.value.filter(item => {
        const keyword = [
            item.uuid,
            item.title,
            item.description,
            item.mime,
            item.kind,
            getStatusText(item),
            getDuration(item),
            item.account?.name,
            item.account?.user,
            item.account?.mail
        ].filter(value => value !== null && value !== undefined).join(' ').toLowerCase();
        return !text || keyword.includes(text);
    });
});

// 归一化列表数据，兼容 data / videos / list 或直接数组
const normalizeList = (result) => {
    const payload = result?.data ?? result?.videos ?? result?.list ?? result ?? [];
    return Array.isArray(payload) ? payload : [];
};

// 切换状态：重置游标后从第一页重新请求
const selectStatus = (value) => {
    statusFilter.value = value;
    reloadVideos();
};

// 重置列表并重新加载第一页
const reloadVideos = () => {
    videos.value = [];
    nextCursor.value = '';
    error.value = '';
    loadVideos(null, false);
    nextTick(() => tableContainer.value?.scrollTo({ top: 0 }));
};

// 加载视频列表：append 为 true 时追加下一页
const loadVideos = async (cursor = null, append = false) => {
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
        const result = await vipFetch('video/list', params);
        const list = normalizeList(result);
        videos.value = append ? [...videos.value, ...list] : list;
        nextCursor.value = result?.next_cursor || '';
    } catch (err) {
        error.value = err.message || '加载失败';
        if (append) {
            useMessage?.error(error.value);
        } else {
            videos.value = [];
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
    await loadVideos(cursor, true);
    if (!nextCursor.value || nextCursor.value === cursor) {
        return;
    }
    await reobserveLoadMore();
};

// 初始化全局观察器 io，哨兵进入视野时请求 /video/list { cursor: next_cursor }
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
    logsLoading: false
}), {
    showDetail,
    currentItem,
    loading: detailLoading,
    error: detailError,
    logs: detailLogs,
    logsLoading: detailLogsLoading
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

// 元数据卡片列表：兼容 meta 数组、meta 对象与 metadata 对象
const metadataList = computed(() => {
    const meta = detailState.currentItem?.meta;
    if (Array.isArray(meta)) {
        return meta.map((entry, index) => {
            if (entry && typeof entry === 'object') {
                return {
                    key: entry.key || entry.name || `meta-${index + 1}`,
                    value: entry.value ?? entry.text ?? entry.content ?? entry.uuid
                };
            }
            return { key: `meta-${index + 1}`, value: entry };
        }).filter(item => item.value !== null && item.value !== undefined && typeof item.value !== 'object');
    }
    return Object.entries(meta || detailState.currentItem?.metadata || {})
        .filter(([, value]) => value !== null && typeof value !== 'object')
        .map(([key, value]) => ({ key, value }));
});

// 统计字段中文映射
const statLabelMap = {
    views: '浏览数',
    view_count: '浏览数',
    play_count: '播放数',
    likes: '点赞数',
    likes_count: '点赞数',
    discuss: '评论数',
    discuss_count: '评论数',
    reply: '回复数',
    share: '分享数',
    picks: '收藏数',
    download: '下载数',
    download_count: '下载数'
};

// 统计卡片列表：合并详情顶层字段、stat 对象与 metadata
const statList = computed(() => {
    const stat = { ...(detailState.currentItem?.stat || {}) };
    ['views', 'view_count', 'play_count', 'likes', 'likes_count', 'discuss', 'discuss_count', 'reply', 'share', 'picks', 'download', 'download_count'].forEach(key => {
        if (detailState.currentItem?.[key] !== undefined) {
            stat[key] = detailState.currentItem[key];
        }
    });
    Object.assign(stat, detailState.meta || {});
    return Object.entries(stat)
        .filter(([, value]) => value !== null && typeof value !== 'object')
        .map(([key, value]) => ({ key, label: statLabelMap[key] || key, value }));
});

// 操作日志列表
const logList = computed(() => Array.isArray(detailState.logs) ? detailState.logs : []);

// 操作日志文本
const getLogText = (log) => log?.action || log?.detail || log?.remark || '-';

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

// 状态文本：1 正常，0 停用，2 归档
const getStatusText = (item) => {
    const statusMap = {
        1: '正常',
        0: '停用',
        2: '归档'
    };
    const status = Number(item?.status);
    return statusMap[status] || item?.status_text || '未知';
};

// 状态样式：正常绿色，归档琥珀色，停用灰色
const getStatusClass = (item) => {
    const status = Number(item?.status);
    if (status === 1) {
        return 'px-2 py-1 rounded bg-emerald-50 text-emerald-600';
    }
    if (status === 2) {
        return 'px-2 py-1 rounded bg-amber-50 text-amber-600';
    }
    return 'px-2 py-1 rounded bg-gray-100 text-gray-500';
};

// 判断是否可发起下架工单
const isNormal = (item) => Number(item?.status) === 1;

// 归一化详情数据：优先使用 info / video 字段
const normalizeDetail = (result) => {
    const payload = result?.data || result || {};
    if (payload.info && typeof payload.info === 'object') {
        return payload.info;
    }
    if (payload.video && typeof payload.video === 'object') {
        return payload.video;
    }
    return payload;
};

// 加载视频操作日志
const loadDetailLogs = async (uuid) => {
    if (!uuid) {
        return;
    }
    detailLogsLoading.value = true;
    try {
        const result = await vipFetch('video/logger', { uuid });
        detailLogs.value = normalizeList(result);
    } catch (err) {
        detailLogs.value = [];
    } finally {
        detailLogsLoading.value = false;
    }
};

// 加载视频详情并打开右侧抽屉
const fetchVideoInfo = async (payload) => {
    detailLoading.value = true;
    detailError.value = '';
    currentItem.value = {};
    detailState.meta = {};
    detailLogs.value = [];
    showDetail.value = true;
    try {
        const result = await vipFetch('video/info', payload);
        currentItem.value = normalizeDetail(result);
        detailState.meta = result?.metadata || {};
        if (!currentItem.value || Object.keys(currentItem.value).length === 0) {
            detailError.value = '未查询到视频信息';
        } else {
            loadDetailLogs(currentItem.value.uuid);
        }
    } catch (err) {
        detailError.value = err.message || '详情加载失败';
    } finally {
        detailLoading.value = false;
    }
};

// 列表行查看详情
const handleDetail = (item) => fetchVideoInfo({ uuid: item.uuid });

// 发起下架工单
const handleTicket = (item) => {
    ticketTarget.value = item;
    ticketReason.value = '';
    showTicket.value = true;
};

// 从详情抽屉发起下架工单
const openTicketFromDetail = () => {
    handleTicket(currentItem.value);
    showDetail.value = false;
};

// 提交下架工单
const handleTicketSubmit = async () => {
    const reason = (ticketReason.value || '').trim();
    if (!reason) {
        useMessage?.error('请填写正当理由');
        return;
    }
    try {
        await vipFetch('ticket/create', {
            subject: 'video',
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
    loadVideos();
});

onUnmounted(() => {
    destroyLoadMoreObserver();
});

defineExpose({ io });
</script>

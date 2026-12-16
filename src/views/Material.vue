<template>
    <div class="p-5 max-w-[1400px] mx-auto">
        <!-- 页面头部 -->
        <div class="flex justify-between items-center mb-5">
            <div>
                <h1 class="text-2xl font-semibold text-gray-800">素材管理</h1>
                <p class="text-sm text-gray-500 mt-1">开发者后台只读视图，内容变更需通过工单流程</p>
            </div>
            <span class="px-3 py-1.5 bg-blue-50 text-blue-600 rounded text-xs">只读</span>
        </div>

        <!-- 搜索栏 -->
        <div class="bg-white rounded-lg shadow-sm p-4 mb-5 flex flex-col lg:flex-row lg:items-center gap-5">
            <!-- 左侧：按用户查找 -->
            <div class="w-full lg:w-[420px] shrink-0">
                <!-- 未选中用户时显示输入框 -->
                <template v-if="!selectedProfile?.uuid">
                    <div class="relative">
                        <button type="button" aria-label="搜索用户" :disabled="userLoading" @click="handleUserSearch"
                            class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-blue-500 transition-colors disabled:opacity-50">
                            <AppIcon name="search" class="block text-lg leading-none" />
                        </button>
                        <input v-model="userKeyword" type="text" placeholder="输入用户 UUID 或 user..."
                            class="w-full pr-10 pl-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
                            @keyup.enter="handleUserSearch" />
                    </div>
                    <span v-if="userError" class="mt-2 block text-xs text-red-500">{{ userError }}</span>
                </template>

                <!-- 已找到用户：资料 + x 重置；输入框隐藏 -->
                <div v-if="selectedProfile?.uuid"
                    class="flex items-center gap-3 bg-blue-50 rounded-lg px-3 py-2.5">
                    <img v-if="selectedProfile.avatar" :src="useImage(selectedProfile.avatar, 80)"
                        :alt="getProfileName(selectedProfile)"
                        class="w-9 h-9 rounded-full object-cover bg-white shrink-0" />
                    <div class="min-w-0 flex-1">
                        <div class="text-sm text-gray-800 truncate">{{ getProfileName(selectedProfile) }}</div>
                        <div class="text-xs text-gray-500 truncate">
                            {{ selectedProfile.user || '-' }} · {{ selectedProfile.uuid }}
                        </div>
                    </div>
                    <button type="button" aria-label="重置用户查找" title="重置查找" @click="clearUser"
                        class="w-7 h-7 flex items-center justify-center rounded text-gray-400 hover:bg-white hover:text-red-500 transition-colors shrink-0">
                        <AppIcon name="close" class="text-base" />
                    </button>
                </div>
            </div>

            <!-- 右侧：类型 + 状态，上下排列并右对齐 -->
            <div class="flex-1 flex flex-col gap-3 lg:items-end">
                <div class="flex flex-wrap items-center justify-end gap-2">
                    <span class="text-sm text-gray-500 w-10 shrink-0">类型</span>
                    <button v-for="option in typeOptions" :key="option.value || 'all-type'" type="button"
                        @click="selectType(option.value)" :class="pillClass(option.value, typeFilter)">
                        {{ option.label }}
                    </button>
                </div>
                <div class="flex flex-wrap items-center justify-end gap-2">
                    <span class="text-sm text-gray-500 w-10 shrink-0">状态</span>
                    <button v-for="option in statusOptions" :key="option.value" type="button"
                        @click="selectStatus(option.value)" :class="pillClass(option.value, statusFilter)">
                        {{ option.label }}
                    </button>
                </div>
            </div>
        </div>

        <!-- 素材列表 -->
        <div class="bg-white rounded-lg shadow-sm overflow-hidden">
            <div ref="tableContainer" class="h-[560px] overflow-auto">
                <table class="w-full table-fixed border-collapse">
                    <colgroup>
                        <col class="w-36" />
                        <col class="w-64" />
                        <col class="w-24" />
                        <col class="w-48" />
                        <col class="w-24" />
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
                                类型</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                所属账户</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                状态</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                大小</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                创建时间</th>
                            <th
                                class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                                操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-if="loading && materials.length === 0">
                            <td colspan="8" class="py-16 text-center text-sm text-gray-500">加载中...</td>
                        </tr>
                        <tr v-else-if="error && materials.length === 0">
                            <td colspan="8" class="py-16 text-center">
                                <p class="text-red-500 text-sm">{{ error }}</p>
                                <button @click="reloadMaterials()"
                                    class="mt-4 px-4 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors">
                                    重新加载
                                </button>
                            </td>
                        </tr>
                        <template v-else>
                            <tr v-for="item in materials" :key="item.uuid" class="hover:bg-gray-50 transition-colors">
                                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100 truncate">{{
                                    item.uuid }}</td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <div class="flex items-center gap-3 min-w-0">
                                        <button v-if="canPreview(item)" type="button" aria-label="查看原图"
                                            @click="openPreview(item)" class="shrink-0">
                                            <img :src="useImage(getThumbnailKey(item), 80)" :alt="getTitle(item)"
                                                class="w-10 h-10 rounded object-cover bg-gray-100" />
                                        </button>
                                        <img v-else-if="hasDriveThumbnail(item)" :src="useImage(getThumbnailKey(item), 80)"
                                            :alt="getTitle(item)" class="w-10 h-10 rounded object-cover bg-gray-100 shrink-0" />
                                        <span v-else
                                            class="w-10 h-10 rounded bg-gray-100 flex items-center justify-center shrink-0">
                                            <AppIcon :name="getTypeIcon(getMaterialType(item))"
                                                class="text-lg text-gray-400" />
                                        </span>
                                        <span class="text-sm text-gray-800 truncate">{{ getTitle(item) }}</span>
                                    </div>
                                </td>
                                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100">{{
                                    getTypeText(getMaterialType(item)) }}</td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <div class="flex items-center gap-2 min-w-0">
                                        <img v-if="item.account?.avatar" :src="useImage(item.account.avatar, 80)"
                                            :alt="getAccountName(item)"
                                            class="w-6 h-6 rounded-full object-cover bg-gray-100 shrink-0" />
                                        <div class="min-w-0 flex-1">
                                            <div class="text-sm text-gray-800 truncate">{{ getAccountName(item) }}</div>
                                            <div class="text-xs text-gray-400 truncate">{{ item.account?.user ||
                                                item.account?.mail || '-' }}</div>
                                        </div>
                                        <button v-if="item.account?.uuid" type="button" aria-label="按此用户查找"
                                            title="按此用户查找" @click="useItemProfile(item)"
                                            class="w-7 h-7 flex items-center justify-center rounded text-gray-400 hover:bg-blue-50 hover:text-blue-500 transition-colors shrink-0">
                                            <AppIcon name="search" class="text-sm" />
                                        </button>
                                    </div>
                                </td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <span :class="getStatusClass(item)">{{ getStatusText(item) }}</span>
                                </td>
                                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100">{{
                                    formatSize(item.size) }}</td>
                                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100">{{
                                    formatTime(item.created) }}</td>
                                <td class="px-4 py-4 border-b border-gray-100">
                                    <button @click="handleDetail(item)"
                                        class="px-3 py-1.5 bg-blue-50 text-blue-500 rounded text-xs hover:bg-blue-100 transition-colors">
                                        详情
                                    </button>
                                </td>
                            </tr>
                            <tr v-if="materials.length === 0">
                                <td colspan="8" class="py-16 text-center text-gray-400 text-sm">暂无素材</td>
                            </tr>
                        </template>
                    </tbody>
                </table>

                <!-- 游标加载状态 -->
                <div v-if="materials.length > 0 && loadingMore" class="py-4 text-center text-sm text-gray-500">加载中...
                </div>
                <div v-else-if="materials.length > 0 && nextCursor" class="py-4 text-center text-xs text-gray-400">
                    滚动到底部加载更多</div>
                <div v-else-if="materials.length > 0" class="py-4 text-center text-xs text-gray-400">已加载全部数据</div>
                <div ref="loadMoreRef" class="h-8"></div>
            </div>
        </div>

        <!-- 底部状态栏 -->
        <div class="mt-5 px-4 py-3 bg-white rounded-lg shadow-sm">
            <span class="text-sm text-gray-600">已加载 {{ materials.length }} 条记录 · 游标自动加载</span>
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
                    <h2 class="text-lg text-gray-800">素材详情</h2>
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
                        <!-- 素材概览 -->
                        <div class="flex gap-4 p-4 bg-gray-50 rounded-lg">
                            <button v-if="getMaterialType(currentItem) === 'image' && canPreview(currentItem)"
                                type="button" aria-label="查看原图" @click="openPreview(currentItem)" class="shrink-0">
                                <img :src="useImage(getThumbnailKey(currentItem), 300)" :alt="getTitle(currentItem)"
                                    class="w-24 h-24 rounded object-cover bg-white cursor-zoom-in" />
                            </button>
                            <img v-else-if="hasDriveThumbnail(currentItem)" :src="useImage(getThumbnailKey(currentItem), 80)"
                                :alt="getTitle(currentItem)" class="w-24 h-24 rounded object-cover bg-white shrink-0" />
                            <div v-else class="w-24 h-24 rounded bg-white flex items-center justify-center shrink-0">
                                <AppIcon :name="getTypeIcon(getMaterialType(currentItem))"
                                    class="text-3xl text-gray-300" />
                            </div>
                            <div class="min-w-0">
                                <div class="font-medium text-gray-800 truncate">{{ getTitle(currentItem) }}</div>
                                <div class="mt-1 text-xs text-gray-500">{{ getTypeText(getMaterialType(currentItem)) }}
                                    · {{ formatSize(currentItem.size) }}</div>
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
                                <span class="text-gray-400">类型</span>
                                <span class="text-gray-700">{{ getTypeText(getMaterialType(currentItem)) }}</span>
                                <span class="text-gray-400">状态</span>
                                <span class="text-gray-700">{{ getStatusText(currentItem) }}</span>
                                <span class="text-gray-400">创建时间</span>
                                <span class="text-gray-700">{{ formatTime(currentItem.created) }}</span>
                            </div>
                        </section>

                        <!-- 文件信息 -->
                        <section class="pt-4 border-t border-gray-100">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">文件信息</h3>
                            <div class="grid grid-cols-[90px_1fr] gap-y-2 text-sm">
                                <span class="text-gray-400">ETag</span>
                                <span class="text-gray-700 break-all">{{ getEtag(currentItem) || '-' }}</span>
                                <span class="text-gray-400">MIME</span>
                                <span class="text-gray-700">{{ currentItem.mime || '-' }}</span>
                                <span class="text-gray-400">扩展名</span>
                                <span class="text-gray-700">{{ currentItem.kind || '-' }}</span>
                                <span class="text-gray-400">尺寸</span>
                                <span class="text-gray-700">{{ getDimension(currentItem) }}</span>
                                <span class="text-gray-400">大小</span>
                                <span class="text-gray-700">{{ formatSize(currentItem.size) }}</span>
                            </div>
                        </section>

                        <!-- 引用统计 -->
                        <section class="pt-4 border-t border-gray-100">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">引用统计</h3>
                            <div class="grid grid-cols-4 gap-3">
                                <div v-for="stat in referenceStats" :key="stat.key" class="bg-gray-50 rounded px-3 py-2">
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
        </aside>

        <!-- 原图预览：useImage(etag, 0) -->
        <div v-if="previewEtag" class="fixed inset-0 z-[1200] bg-black/85 flex items-center justify-center p-6"
            @click.self="closePreview">
            <button type="button" aria-label="关闭原图" @click="closePreview"
                class="absolute right-6 top-6 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors">
                <AppIcon name="close" class="text-2xl" />
            </button>
            <img :src="useImage(previewEtag, 0)" :alt="previewTitle"
                class="max-w-[92vw] max-h-[92vh] object-contain rounded shadow-2xl" />
        </div>
    </div>
</template>

<script setup>
// 素材管理页面：开发者后台只读视图，支持按用户、类型、状态筛选
const state = reactive({
    userKeyword: '',
    selectedProfile: {},
    userLoading: false,
    userError: '',
    typeFilter: null,
    statusFilter: null,
    materials: [],
    loading: false,
    loadingMore: false,
    error: '',
    nextCursor: '',
    previewEtag: '',
    previewTitle: ''
});
const {
    userKeyword,
    selectedProfile,
    userLoading,
    userError,
    typeFilter,
    statusFilter,
    materials,
    loading,
    loadingMore,
    error,
    nextCursor,
    previewEtag,
    previewTitle
} = toRefs(state);

// 每页请求条数
const pageSize = 20;

// 素材列表滚动容器与底部哨兵
const tableContainer = useTemplateRef('tableContainer');
const loadMoreRef = useTemplateRef('loadMoreRef');
const io = shallowRef(null);
let observedRoot = null;

// 类型筛选项
const typeOptions = [
    { value: null, label: '全部类型' },
    { value: 'image', label: '图片' },
    { value: 'video', label: '视频' },
    { value: 'audio', label: '音频' },
    { value: 'drive', label: '云盘' }
];

// 状态筛选项：0 停用，1 正常，2 归档
const statusOptions = [
    { value: null, label: '全部状态' },
    { value: 0, label: '停用' },
    { value: 1, label: '正常' },
    { value: 2, label: '归档' }
];

// 胶囊样式
const pillClass = (value, current) => [
    'px-3 py-1.5 rounded-full text-xs transition-colors',
    current === value ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
];

// 判断输入是否为 UUID
const isUuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
    || /^[0-9a-f]{32}$/i.test(value);

// 获取用户展示名称
const getProfileName = (profile) => profile?.name || profile?.user || '-';

// 获取素材标题
const getTitle = (item) => item?.title || item?.name || '-';

// 获取账户名称
const getAccountName = (item) => item?.account?.name || item?.account?.user || '-';

// 根据 type / mime / kind 推导素材类型
const getMaterialType = (item) => {
    if (item?.type === 'drive') {
        return 'drive';
    }
    const mime = item?.mime || '';
    const kind = item?.kind || '';
    if (mime.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(kind)) {
        return 'image';
    }
    if (mime.startsWith('video/') || /\.(mp4|mov|avi|mkv|webm)$/i.test(kind)) {
        return 'video';
    }
    if (mime.startsWith('audio/') || /\.(mp3|wav|m4a|aac|flac)$/i.test(kind)) {
        return 'audio';
    }
    return item?.type || 'other';
};

// 从 meta 中读取指定键，兼容对象与数组结构
const getMetaValue = (item, key) => {
    const meta = item?.meta;
    if (Array.isArray(meta)) {
        const entry = meta.find(value => value && typeof value === 'object' && (value.key === key || value.name === key));
        return entry?.value ?? entry?.[key];
    }
    return meta?.[key];
};

// 获取图片尺寸
const getDimension = (item) => {
    const width = getMetaValue(item, 'width');
    const height = getMetaValue(item, 'height');
    return width && height ? `${width} × ${height}` : '-';
};

// 获取 ETag
const getEtag = (item) => item?.etag || '';

// 获取缩略图 key：云盘使用 mime，其余素材使用 etag
const getThumbnailKey = (item) => {
    if (getMaterialType(item) === 'drive') {
        return item?.mime || '';
    }
    return getEtag(item);
};

// 云盘素材是否有 mime 缩略图
const hasDriveThumbnail = (item) => getMaterialType(item) === 'drive' && !!item?.mime;

// 是否允许打开原图预览：云盘仅展示缩略图
const canPreview = (item) => getMaterialType(item) !== 'drive' && !!getEtag(item);

// 类型图标
const getTypeIcon = (type) => {
    const iconMap = {
        image: 'image',
        video: 'movie',
        audio: 'description',
        drive: 'cloud'
    };
    return iconMap[type] || 'folder';
};

// 类型文本
const getTypeText = (type) => {
    const typeMap = {
        image: '图片',
        video: '视频',
        audio: '音频',
        drive: '云盘'
    };
    return typeMap[type] || type || '其他';
};

// 状态文本
const getStatusText = (item) => {
    const statusMap = {
        0: '停用',
        1: '正常',
        2: '归档'
    };
    const status = Number(item?.status);
    return statusMap[status] || item?.status_text || '未知';
};

// 状态样式
const getStatusClass = (item) => {
    const status = Number(item?.status);
    if (status === 1) {
        return 'px-2 py-1 rounded text-xs bg-emerald-50 text-emerald-600';
    }
    if (status === 2) {
        return 'px-2 py-1 rounded text-xs bg-amber-50 text-amber-600';
    }
    return 'px-2 py-1 rounded text-xs bg-gray-100 text-gray-500';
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

// 按 UUID 或 user 查找用户
const handleUserSearch = async () => {
    const keyword = userKeyword.value.trim();
    if (!keyword) {
        userError.value = '请输入用户 UUID 或 user';
        return;
    }
    userLoading.value = true;
    userError.value = '';
    try {
        const byUuid = isUuid(keyword);
        const profile = await apiFetch(byUuid ? 'profile/uuid' : 'profile/user', byUuid ? { uuid: keyword } : { user: keyword });
        const target = profile?.data || profile || {};
        if (!target.uuid) {
            selectedProfile.value = {};
            userError.value = '未找到用户';
            reloadMaterials();
            return;
        }
        selectedProfile.value = target;
        reloadMaterials();
    } catch (err) {
        selectedProfile.value = {};
        userError.value = err?.message || '查询用户失败';
    } finally {
        userLoading.value = false;
    }
};

// 清除已选用户
const clearUser = () => {
    userKeyword.value = '';
    selectedProfile.value = {};
    userError.value = '';
    reloadMaterials();
};

// 使用列表行中的账户作为左侧查找条件
const useItemProfile = (item) => {
    const account = item?.account || {};
    if (!account.uuid) {
        return;
    }
    userKeyword.value = account.user || account.name || String(account.uuid);
    selectedProfile.value = { ...account };
    userError.value = '';
    reloadMaterials();
};

// 归一化列表数据，兼容 data / materials / 直接数组
const normalizeList = (result) => {
    const payload = result?.data ?? result?.materials ?? result ?? [];
    return Array.isArray(payload) ? payload : [];
};

// 切换类型：重置游标后从第一页重新请求
const selectType = (value) => {
    typeFilter.value = value;
    reloadMaterials();
};

// 切换状态：重置游标后从第一页重新请求
const selectStatus = (value) => {
    statusFilter.value = value;
    reloadMaterials();
};

// 重置列表并重新加载第一页
const reloadMaterials = () => {
    materials.value = [];
    nextCursor.value = '';
    error.value = '';
    loadMaterials(null, false);
    nextTick(() => tableContainer.value?.scrollTo({ top: 0 }));
};

// 加载素材列表：append 为 true 时追加下一页
const loadMaterials = async (cursor = null, append = false) => {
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
        const params = {
            account: selectedProfile.value?.uuid || null,
            type: typeFilter.value,
            status: statusFilter.value,
            cursor,
            limit: pageSize
        };
        const result = await vipFetch('material/list', params);
        const list = normalizeList(result);
        materials.value = append ? [...materials.value, ...list] : list;
        nextCursor.value = result?.next_cursor || '';
    } catch (err) {
        error.value = err?.message || '加载失败';
        if (append) {
            useMessage?.error(error.value);
        } else {
            materials.value = [];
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

// 按游标加载更多
const loadMoreIfVisible = async () => {
    if (loading.value || loadingMore.value || !nextCursor.value) {
        return;
    }
    const cursor = nextCursor.value;
    await loadMaterials(cursor, true);
    if (!nextCursor.value || nextCursor.value === cursor) {
        return;
    }
    await reobserveLoadMore();
};

// 初始化全局观察器 io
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

// 引用统计字段映射
const referenceStatMap = {
    drive_count: '云盘',
    notes_count: '笔记',
    article_count: '文章',
    discuss_count: '评论'
};

// 引用统计：按固定顺序展示素材被引用次数
const referenceStats = computed(() => Object.entries(referenceStatMap).map(([key, label]) => ({
    key,
    label,
    value: Number(detailState.currentItem?.[key]) || 0
})));

// 操作日志列表
const logList = computed(() => Array.isArray(detailState.logs) ? detailState.logs : []);

// 操作日志文本
const getLogText = (log) => log?.action || log?.detail || log?.remark || '-';

// 归一化详情数据
const normalizeDetail = (result) => {
    const payload = result?.data || result || {};
    if (payload.info && typeof payload.info === 'object') {
        return payload.info;
    }
    if (payload.material && typeof payload.material === 'object') {
        return payload.material;
    }
    return payload;
};

// 加载素材操作日志
const loadDetailLogs = async (uuid) => {
    if (!uuid) {
        return;
    }
    detailLogsLoading.value = true;
    try {
        const result = await vipFetch('material/logger', { uuid });
        detailLogs.value = normalizeList(result);
    } catch (err) {
        detailLogs.value = [];
    } finally {
        detailLogsLoading.value = false;
    }
};

// 加载素材详情并打开右侧抽屉
const fetchMaterialInfo = async (payload) => {
    detailLoading.value = true;
    detailError.value = '';
    currentItem.value = {};
    detailState.meta = {};
    detailLogs.value = [];
    showDetail.value = true;
    try {
        const result = await vipFetch('material/info', payload);
        currentItem.value = normalizeDetail(result);
        detailState.meta = result?.metadata || {};
        if (!currentItem.value || Object.keys(currentItem.value).length === 0) {
            detailError.value = '未查询到素材信息';
        } else {
            loadDetailLogs(currentItem.value.uuid);
        }
    } catch (err) {
        detailError.value = err?.message || '详情加载失败';
    } finally {
        detailLoading.value = false;
    }
};

// 列表行查看详情
const handleDetail = (item) => fetchMaterialInfo({ uuid: item.uuid });

// 打开原图预览
const openPreview = (item) => {
    if (getMaterialType(item) === 'drive') {
        return;
    }
    const etag = getEtag(item);
    if (!etag) {
        return;
    }
    previewEtag.value = etag;
    previewTitle.value = getTitle(item);
};

// 关闭原图预览
const closePreview = () => {
    previewEtag.value = '';
    previewTitle.value = '';
};

onMounted(() => {
    loadMaterials(null, false);
});

defineExpose({ io });
</script>

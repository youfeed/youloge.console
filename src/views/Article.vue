<template>
    <div class="p-5 max-w-[1400px] mx-auto">
        <!-- 页面头部 -->
        <div class="flex justify-between items-center mb-5">
            <h1 class="text-2xl font-semibold text-gray-800">文章管理</h1>
            <button
                @click="handleCreate"
                class="px-5 py-2.5 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
                新建文章
            </button>
        </div>

        <!-- 搜索栏 -->
        <div class="flex gap-3 mb-5 bg-white p-4 rounded-lg shadow-sm">
            <input
                v-model="searchText"
                type="text"
                placeholder="搜索文章标题..."
                class="flex-1 px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
            />
            <select
                v-model="statusFilter"
                class="px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm cursor-pointer"
            >
                <option value="">全部状态</option>
                <option value="published">已发布</option>
                <option value="draft">草稿</option>
                <option value="review">审核中</option>
            </select>
        </div>

        <!-- 文章列表 -->
        <div class="bg-white rounded-lg shadow-sm overflow-hidden">
            <table class="w-full text-sm">
                <thead class="bg-gray-50 text-gray-500">
                    <tr>
                        <th class="text-left px-4 py-3 font-medium">标题</th>
                        <th class="text-left px-4 py-3 font-medium">分类</th>
                        <th class="text-left px-4 py-3 font-medium">状态</th>
                        <th class="text-left px-4 py-3 font-medium">阅读量</th>
                        <th class="text-left px-4 py-3 font-medium">更新时间</th>
                        <th class="text-left px-4 py-3 font-medium">操作</th>
                    </tr>
                </thead>
                <tbody>
                    <tr
                        v-for="item in filteredList"
                        :key="item.id"
                        class="border-t border-gray-100 hover:bg-gray-50"
                    >
                        <td class="px-4 py-3 text-gray-800 max-w-80 truncate">{{ item.title }}</td>
                        <td class="px-4 py-3 text-gray-500">{{ item.category }}</td>
                        <td class="px-4 py-3">
                            <span :class="getStatusClass(item.status)">{{ getStatusText(item.status) }}</span>
                        </td>
                        <td class="px-4 py-3 text-gray-500">{{ formatNumber(item.views) }}</td>
                        <td class="px-4 py-3 text-gray-500">{{ formatDate(item.updatedAt) }}</td>
                        <td class="px-4 py-3">
                            <div class="flex gap-3">
                                <button
                                    @click="handleEdit(item)"
                                    class="text-gray-600 hover:text-blue-500"
                                >
                                    编辑
                                </button>
                                <button
                                    @click="handleDelete(item)"
                                    class="text-gray-600 hover:text-red-500"
                                >
                                    删除
                                </button>
                            </div>
                        </td>
                    </tr>
                    <tr v-if="filteredList.length === 0">
                        <td colspan="6" class="px-4 py-16 text-center text-gray-400">暂无文章</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
// 文章管理页面：提供本地演示数据、搜索筛选与基础操作
const state = reactive({
    searchText: '',
    statusFilter: '',
    articles: [
        { id: 1, title: '如何快速搭建个人博客', category: '技术', status: 'published', views: 3280, updatedAt: '2024-01-06' },
        { id: 2, title: '本周产品动态汇总', category: '公告', status: 'published', views: 1560, updatedAt: '2024-01-05' },
        { id: 3, title: '前端性能优化实践', category: '技术', status: 'review', views: 0, updatedAt: '2024-01-04' },
        { id: 4, title: '团队协作工具选型', category: '随笔', status: 'draft', views: 0, updatedAt: '2024-01-03' },
    ]
});
const { searchText, statusFilter, articles } = toRefs(state);

// 过滤后的文章列表
const filteredList = computed(() => {
    let list = articles.value;
    const text = searchText.value.trim().toLowerCase();
    if (text) {
        list = list.filter(item => item.title.toLowerCase().includes(text));
    }
    if (statusFilter.value) {
        list = list.filter(item => item.status === statusFilter.value);
    }
    return list;
});

// 状态文本映射
const getStatusText = (status) => {
    const statusMap = {
        published: '已发布',
        draft: '草稿',
        review: '审核中'
    };
    return statusMap[status] || '未知';
};

// 状态样式映射
const getStatusClass = (status) => {
    const classMap = {
        published: 'px-2 py-1 rounded text-xs bg-green-50 text-green-600',
        draft: 'px-2 py-1 rounded text-xs bg-gray-100 text-gray-500',
        review: 'px-2 py-1 rounded text-xs bg-yellow-50 text-yellow-600'
    };
    return classMap[status] || 'px-2 py-1 rounded text-xs bg-gray-100 text-gray-500';
};

// 格式化阅读量
const formatNumber = (num) => num >= 1000 ? `${(num / 1000).toFixed(1)}k` : String(num);

// 格式化日期
const formatDate = (date) => new Date(date).toLocaleDateString('zh-CN');

// 获取当天日期
const getToday = () => new Date().toISOString().slice(0, 10);

// 新建文章
const handleCreate = () => {
    articles.value.unshift({
        id: Date.now(),
        title: '未命名文章',
        category: '随笔',
        status: 'draft',
        views: 0,
        updatedAt: getToday()
    });
    useMessage.success('文章已新建');
};

// 编辑文章
const handleEdit = (item) => {
    const title = prompt('编辑文章标题', item.title);
    if (title !== null && title.trim()) {
        item.title = title.trim();
        item.updatedAt = getToday();
        useMessage.success('文章已更新');
    }
};

// 删除文章
const handleDelete = (item) => {
    if (!confirm(`确定要删除「${item.title}」吗?`)) {
        return;
    }
    const index = articles.value.findIndex(article => article.id === item.id);
    if (index !== -1) {
        articles.value.splice(index, 1);
        useMessage.success('文章已删除');
    }
};
</script>

<template>
    <div class="p-5 max-w-[1400px] mx-auto">
        <!-- 页面头部 -->
        <div class="flex justify-between items-center mb-5">
            <h1 class="text-2xl font-semibold text-gray-800">笔记管理</h1>
            <button
                @click="handleCreate"
                class="px-5 py-2.5 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
                新建笔记
            </button>
        </div>

        <!-- 搜索栏 -->
        <div class="flex gap-3 mb-5 bg-white p-4 rounded-lg shadow-sm">
            <input
                v-model="searchText"
                type="text"
                placeholder="搜索笔记标题或内容..."
                class="flex-1 px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
            />
            <select
                v-model="categoryFilter"
                class="px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm cursor-pointer"
            >
                <option value="">全部分类</option>
                <option value="work">工作</option>
                <option value="life">生活</option>
                <option value="idea">灵感</option>
            </select>
        </div>

        <!-- 笔记列表 -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div
                v-for="item in filteredList"
                :key="item.id"
                class="bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow"
            >
                <div class="flex items-start justify-between gap-3">
                    <h3 class="font-medium text-gray-800 truncate">{{ item.title }}</h3>
                    <span class="px-2 py-1 bg-blue-50 text-blue-500 rounded text-xs shrink-0">{{ getCategoryText(item.category) }}</span>
                </div>
                <p class="text-sm text-gray-500 mt-3 line-clamp-2">{{ item.content }}</p>
                <div class="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 text-xs text-gray-400">
                    <span>更新于 {{ formatDate(item.updatedAt) }}</span>
                    <div class="flex gap-3">
                        <button
                            @click="handleEdit(item)"
                            class="hover:text-blue-500"
                        >
                            编辑
                        </button>
                        <button
                            @click="handleDelete(item)"
                            class="hover:text-red-500"
                        >
                            删除
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- 空状态 -->
        <div v-if="filteredList.length === 0" class="py-16 text-center text-gray-400 text-sm">
            暂无笔记
        </div>
    </div>
</template>

<script setup>
// 笔记管理页面：提供本地演示数据、搜索筛选与基础操作
const state = reactive({
    searchText: '',
    categoryFilter: '',
    notes: [
        { id: 1, title: '项目排期梳理', content: '整理本周迭代任务，确认前后端联调时间与发布节点。', category: 'work', updatedAt: '2024-01-06' },
        { id: 2, title: '周末旅行清单', content: '出发前检查证件、充电宝、雨具与常用药品，别忘了相机。', category: 'life', updatedAt: '2024-01-05' },
        { id: 3, title: '产品灵感记录', content: '为控制台增加一个快捷搜索入口，支持按模块快速跳转。', category: 'idea', updatedAt: '2024-01-04' },
        { id: 4, title: '会议纪要', content: '确认下周进行用户访谈，重点收集素材上传流程的反馈。', category: 'work', updatedAt: '2024-01-03' },
    ]
});
const { searchText, categoryFilter, notes } = toRefs(state);

// 过滤后的笔记列表
const filteredList = computed(() => {
    let list = notes.value;
    const text = searchText.value.trim().toLowerCase();
    if (text) {
        list = list.filter(item => `${item.title} ${item.content}`.toLowerCase().includes(text));
    }
    if (categoryFilter.value) {
        list = list.filter(item => item.category === categoryFilter.value);
    }
    return list;
});

// 分类文本映射
const getCategoryText = (category) => {
    const categoryMap = {
        work: '工作',
        life: '生活',
        idea: '灵感'
    };
    return categoryMap[category] || '其他';
};

// 格式化日期
const formatDate = (date) => new Date(date).toLocaleDateString('zh-CN');

// 获取当天日期
const getToday = () => new Date().toISOString().slice(0, 10);

// 新建笔记
const handleCreate = () => {
    notes.value.unshift({
        id: Date.now(),
        title: '未命名笔记',
        content: '点击编辑开始记录你的想法。',
        category: 'idea',
        updatedAt: getToday()
    });
    useMessage.success('笔记已新建');
};

// 编辑笔记
const handleEdit = (item) => {
    const title = prompt('编辑笔记标题', item.title);
    if (title !== null && title.trim()) {
        item.title = title.trim();
        item.updatedAt = getToday();
        useMessage.success('笔记已更新');
    }
};

// 删除笔记
const handleDelete = (item) => {
    if (!confirm(`确定要删除「${item.title}」吗?`)) {
        return;
    }
    const index = notes.value.findIndex(note => note.id === item.id);
    if (index !== -1) {
        notes.value.splice(index, 1);
        useMessage.success('笔记已删除');
    }
};
</script>

<template>
    <div class="p-5 max-w-[1400px] mx-auto">
        <!-- 页面头部 -->
        <div class="flex justify-between items-center mb-5">
            <h1 class="text-2xl font-semibold text-gray-800">云盘管理</h1>
            <button
                @click="handleUpload"
                class="px-5 py-2.5 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
                上传文件
            </button>
        </div>

        <!-- 搜索栏 -->
        <div class="flex gap-3 mb-5 bg-white p-4 rounded-lg shadow-sm">
            <input
                v-model="searchText"
                type="text"
                placeholder="搜索文件名称..."
                class="flex-1 px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
            />
            <select
                v-model="typeFilter"
                class="px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm cursor-pointer"
            >
                <option value="">全部类型</option>
                <option value="document">文档</option>
                <option value="image">图片</option>
                <option value="video">视频</option>
                <option value="archive">压缩包</option>
            </select>
        </div>

        <!-- 文件列表 -->
        <div class="bg-white rounded-lg shadow-sm overflow-hidden">
            <table class="w-full text-sm">
                <thead class="bg-gray-50 text-gray-500">
                    <tr>
                        <th class="text-left px-4 py-3 font-medium">文件名称</th>
                        <th class="text-left px-4 py-3 font-medium">类型</th>
                        <th class="text-left px-4 py-3 font-medium">大小</th>
                        <th class="text-left px-4 py-3 font-medium">存储位置</th>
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
                        <td class="px-4 py-3 text-gray-800">
                            <span class="mr-2">{{ getTypeIcon(item.type) }}</span>
                            <span class="max-w-64 truncate inline-block align-bottom">{{ item.name }}</span>
                        </td>
                        <td class="px-4 py-3 text-gray-500">{{ getTypeName(item.type) }}</td>
                        <td class="px-4 py-3 text-gray-500">{{ formatSize(item.size) }}</td>
                        <td class="px-4 py-3 text-gray-500">{{ item.location }}</td>
                        <td class="px-4 py-3 text-gray-500">{{ formatDate(item.updatedAt) }}</td>
                        <td class="px-4 py-3">
                            <div class="flex gap-3">
                                <button
                                    @click="handleShare(item)"
                                    class="text-gray-600 hover:text-blue-500"
                                >
                                    分享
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
                        <td colspan="6" class="px-4 py-16 text-center text-gray-400">暂无文件</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
// 云盘管理页面：提供本地演示数据、搜索筛选与基础操作
const state = reactive({
    searchText: '',
    typeFilter: '',
    files: [
        { id: 1, name: '产品手册.pdf', type: 'document', size: 2097152, location: '团队共享', updatedAt: '2024-01-06' },
        { id: 2, name: '首页视觉稿.png', type: 'image', size: 5242880, location: '我的空间', updatedAt: '2024-01-05' },
        { id: 3, name: '产品演示.mp4', type: 'video', size: 104857600, location: '团队共享', updatedAt: '2024-01-04' },
        { id: 4, name: '项目归档.zip', type: 'archive', size: 32505856, location: '我的空间', updatedAt: '2024-01-03' },
    ]
});
const { searchText, typeFilter, files } = toRefs(state);

// 过滤后的文件列表
const filteredList = computed(() => {
    let list = files.value;
    const text = searchText.value.trim().toLowerCase();
    if (text) {
        list = list.filter(item => item.name.toLowerCase().includes(text));
    }
    if (typeFilter.value) {
        list = list.filter(item => item.type === typeFilter.value);
    }
    return list;
});

// 类型图标映射
const getTypeIcon = (type) => {
    const iconMap = {
        document: '📄',
        image: '🖼️',
        video: '🎬',
        archive: '📦'
    };
    return iconMap[type] || '📁';
};

// 类型文本映射
const getTypeName = (type) => {
    const typeMap = {
        document: '文档',
        image: '图片',
        video: '视频',
        archive: '压缩包'
    };
    return typeMap[type] || '其他';
};

// 格式化文件大小
const formatSize = (bytes) => {
    if (bytes === 0) {
        return '0 B';
    }
    const units = ['B', 'KB', 'MB', 'GB'];
    const index = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${Math.round(bytes / Math.pow(1024, index) * 100) / 100} ${units[index]}`;
};

// 格式化日期
const formatDate = (date) => new Date(date).toLocaleDateString('zh-CN');

// 获取当天日期
const getToday = () => new Date().toISOString().slice(0, 10);

// 上传文件
const handleUpload = () => {
    files.value.unshift({
        id: Date.now(),
        name: `新建文件-${files.value.length + 1}.txt`,
        type: 'document',
        size: 1024,
        location: '我的空间',
        updatedAt: getToday()
    });
    useMessage.success('文件已上传');
};

// 分享文件
const handleShare = () => {
    useMessage.info('分享功能即将开放');
};

// 删除文件
const handleDelete = (item) => {
    if (!confirm(`确定要删除「${item.name}」吗?`)) {
        return;
    }
    const index = files.value.findIndex(file => file.id === item.id);
    if (index !== -1) {
        files.value.splice(index, 1);
        useMessage.success('文件已删除');
    }
};
</script>

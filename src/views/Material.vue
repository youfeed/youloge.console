<template>
  <div class="p-5 max-w-[1400px] mx-auto">
    <!-- 页面头部 -->
    <div class="flex justify-between items-center mb-5">
      <h1 class="text-2xl font-semibold text-gray-800">素材管理</h1>
      <button
        @click="handleUpload"
        class="px-5 py-2.5 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
      >
        上传素材
      </button>
    </div>

    <!-- 搜索栏 -->
    <div class="flex gap-3 mb-5 bg-white p-4 rounded-lg shadow-sm">
      <input
        v-model="searchText"
        type="text"
        placeholder="搜索素材名称..."
        class="flex-1 px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
      />
      <select
        v-model="typeFilter"
        class="px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm cursor-pointer"
      >
        <option value="">全部类型</option>
        <option value="image">图片</option>
        <option value="video">视频</option>
        <option value="audio">音频</option>
        <option value="document">文档</option>
      </select>
    </div>

    <!-- 素材网格 -->
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      <div
        v-for="item in filteredList"
        :key="item.id"
        class="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow group"
      >
        <!-- 预览区域 -->
        <div class="aspect-square bg-gray-100 relative overflow-hidden">
          <div class="w-full h-full flex items-center justify-center text-6xl">
            {{ getIcon(item.type) }}
          </div>
          <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              @click="handlePreview(item)"
              class="px-3 py-1.5 bg-white rounded text-sm hover:bg-gray-100"
            >
              预览
            </button>
            <button
              @click="handleEdit(item)"
              class="px-3 py-1.5 bg-white rounded text-sm hover:bg-gray-100"
            >
              编辑
            </button>
          </div>
        </div>

        <!-- 信息区域 -->
        <div class="p-3">
          <h3 class="font-medium text-gray-800 truncate mb-1">{{ item.name }}</h3>
          <div class="flex justify-between items-center text-xs text-gray-500">
            <span>{{ formatSize(item.size) }}</span>
            <span>{{ formatDate(item.createdAt) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="filteredList.length === 0" class="py-16 text-center text-gray-400 text-sm">
      暂无素材
    </div>

    <!-- 分页 -->
    <div class="flex justify-between items-center mt-5 px-4 py-4 bg-white rounded-lg shadow-sm">
      <span class="text-sm text-gray-600">共 {{ total }} 条记录</span>
      <div class="flex items-center gap-3">
        <button
          :disabled="currentPage === 1"
          @click="currentPage--"
          :class="[
            'px-4 py-1.5 border rounded text-sm transition-colors',
            currentPage === 1
              ? 'border-gray-300 text-gray-300 cursor-not-allowed'
              : 'border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-500'
          ]"
        >
          上一页
        </button>
        <div class="flex gap-1">
          <span
            v-for="page in totalPages"
            :key="page"
            @click="currentPage = page"
            :class="[
              'min-w-8 h-8 flex items-center justify-center rounded text-sm cursor-pointer transition-colors',
              currentPage === page
                ? 'bg-blue-500 text-white'
                : 'hover:text-blue-500'
            ]"
          >
            {{ page }}
          </span>
        </div>
        <button
          :disabled="currentPage === totalPages"
          @click="currentPage++"
          :class="[
            'px-4 py-1.5 border rounded text-sm transition-colors',
            currentPage === totalPages
              ? 'border-gray-300 text-gray-300 cursor-not-allowed'
              : 'border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-500'
          ]"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, toRefs, computed } from 'vue'

// 模拟数据
const mockData = [
  { id: 1, name: '产品封面.jpg', type: 'image', size: 1024000, createdAt: '2024-01-01' },
  { id: 2, name: '宣传片.mp4', type: 'video', size: 52428800, createdAt: '2024-01-02' },
  { id: 3, name: '背景音乐.mp3', type: 'audio', size: 5242880, createdAt: '2024-01-03' },
  { id: 4, name: '产品手册.pdf', type: 'document', size: 2097152, createdAt: '2024-01-04' },
  { id: 5, name: 'Logo.png', type: 'image', size: 512000, createdAt: '2024-01-05' },
  { id: 6, name: '演示视频.mp4', type: 'video', size: 104857600, createdAt: '2024-01-06' },
]

const state = reactive({
  searchText: '',
  typeFilter: '',
  currentPage: 1,
  pageSize: 10,
  materials: [...mockData]
}), { searchText, typeFilter, currentPage, pageSize, materials } = toRefs(state)

// 过滤后的列表
const filteredList = computed(() => {
  let list = materials.value

  if (searchText.value) {
    const text = searchText.value.toLowerCase()
    list = list.filter(item =>
      item.name.toLowerCase().includes(text)
    )
  }

  if (typeFilter.value) {
    list = list.filter(item => item.type === typeFilter.value)
  }

  return list
})

const total = computed(() => filteredList.value.length)
const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

// 获取图标
const getIcon = (type) => {
  const icons = {
    image: '🖼️',
    video: '🎬',
    audio: '🎵',
    document: '📄'
  }
  return icons[type] || '📁'
}

// 格式化文件大小
const formatSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

// 格式化日期
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

// 上传
const handleUpload = () => {
  console.log('上传素材')
}

// 预览
const handlePreview = (item) => {
  console.log('预览:', item)
}

// 编辑
const handleEdit = (item) => {
  console.log('编辑:', item)
}
</script>

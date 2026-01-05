<template>
  <div class="p-5 max-w-[1400px] mx-auto">
    <!-- 页面头部 -->
    <div class="flex justify-between items-center mb-5">
      <h1 class="text-2xl font-semibold text-gray-800">视频管理</h1>
      <button
        @click="handleUpload"
        class="px-5 py-2.5 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
      >
        上传视频
      </button>
    </div>

    <!-- 搜索栏 -->
    <div class="flex gap-3 mb-5 bg-white p-4 rounded-lg shadow-sm">
      <input
        v-model="searchText"
        type="text"
        placeholder="搜索视频标题..."
        class="flex-1 px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
      />
      <select
        v-model="statusFilter"
        class="px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm cursor-pointer"
      >
        <option value="">全部状态</option>
        <option value="published">已发布</option>
        <option value="draft">草稿</option>
        <option value="processing">处理中</option>
      </select>
    </div>

    <!-- 视频列表 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      <div
        v-for="item in filteredList"
        :key="item.id"
        class="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow group"
      >
        <!-- 缩略图 -->
        <div class="aspect-video bg-gray-900 relative overflow-hidden">
          <div class="w-full h-full flex items-center justify-center">
            <span class="text-6xl">🎬</span>
          </div>
          <div class="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
            {{ formatDuration(item.duration) }}
          </div>
          <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button
              @click="handlePlay(item)"
              class="px-4 py-2 bg-white rounded text-sm hover:bg-gray-100"
            >
              播放
            </button>
          </div>
        </div>

        <!-- 信息区域 -->
        <div class="p-4">
          <h3 class="font-medium text-gray-800 truncate mb-2">{{ item.title }}</h3>
          <div class="space-y-2">
            <div class="flex items-center text-sm text-gray-500">
              <span class="mr-2">👁️</span>
              <span>{{ formatNumber(item.views) }}</span>
            </div>
            <div class="flex items-center text-sm text-gray-500">
              <span class="mr-2">⏱️</span>
              <span>{{ formatDate(item.createdAt) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span
                :class="[
                  'px-2 py-1 rounded text-xs',
                  item.status === 'published' ? 'bg-green-50 text-green-500' :
                  item.status === 'draft' ? 'bg-gray-100 text-gray-500' :
                  'bg-yellow-50 text-yellow-500'
                ]"
              >
                {{ getStatusText(item.status) }}
              </span>
              <div class="flex gap-2">
                <button
                  @click="handleEdit(item)"
                  class="text-sm text-gray-600 hover:text-blue-500"
                >
                  编辑
                </button>
                <button
                  @click="handleDelete(item)"
                  class="text-sm text-gray-600 hover:text-red-500"
                >
                  删除
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="filteredList.length === 0" class="py-16 text-center text-gray-400 text-sm">
      暂无视频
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
  { id: 1, title: '产品介绍视频', duration: 180, views: 1250, status: 'published', createdAt: '2024-01-01' },
  { id: 2, title: '使用教程', duration: 300, views: 856, status: 'published', createdAt: '2024-01-02' },
  { id: 3, title: '宣传片', duration: 120, views: 2341, status: 'draft', createdAt: '2024-01-03' },
  { id: 4, title: '客户案例', duration: 240, views: 567, status: 'processing', createdAt: '2024-01-04' },
  { id: 5, title: '功能演示', duration: 150, views: 1890, status: 'published', createdAt: '2024-01-05' },
]

const state = reactive({
  searchText: '',
  statusFilter: '',
  currentPage: 1,
  pageSize: 8,
  videos: [...mockData]
}), { searchText, statusFilter, currentPage, pageSize, videos } = toRefs(state)

// 过滤后的列表
const filteredList = computed(() => {
  let list = videos.value

  if (searchText.value) {
    const text = searchText.value.toLowerCase()
    list = list.filter(item =>
      item.title.toLowerCase().includes(text)
    )
  }

  if (statusFilter.value) {
    list = list.filter(item => item.status === statusFilter.value)
  }

  return list
})

const total = computed(() => filteredList.value.length)
const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

// 格式化时长
const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// 格式化数字
const formatNumber = (num) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

// 格式化日期
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    published: '已发布',
    draft: '草稿',
    processing: '处理中'
  }
  return statusMap[status] || status
}

// 上传
const handleUpload = () => {
  console.log('上传视频')
}

// 播放
const handlePlay = (item) => {
  console.log('播放视频:', item)
}

// 编辑
const handleEdit = (item) => {
  console.log('编辑视频:', item)
}

// 删除
const handleDelete = (item) => {
  if (confirm(`确定要删除 "${item.title}" 吗?`)) {
    const index = videos.value.findIndex(v => v.id === item.id)
    if (index !== -1) {
      videos.value.splice(index, 1)
    }
  }
}
</script>

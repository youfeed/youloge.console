<template>
  <div class="p-5 max-w-[1400px] mx-auto">
    <!-- 页面头部 -->
    <div class="flex justify-between items-center mb-5">
      <h1 class="text-2xl font-semibold text-gray-800">账户管理</h1>
      <button
        @click="handleAdd"
        class="px-5 py-2.5 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
      >
        新增账户
      </button>
    </div>

    <!-- 搜索栏 -->
    <div class="flex gap-3 mb-5 bg-white p-4 rounded-lg shadow-sm">
      <input
        v-model="searchText"
        type="text"
        placeholder="搜索用户名、邮箱..."
        class="flex-1 px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
      />
      <select
        v-model="statusFilter"
        class="px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm cursor-pointer"
      >
        <option value="">全部状态</option>
        <option value="active">启用</option>
        <option value="inactive">禁用</option>
      </select>
    </div>

    <!-- 数据表格 -->
    <div class="bg-white rounded-lg shadow-sm overflow-hidden">
      <!-- 加载状态 -->
      <div v-if="loading" class="py-16 text-center">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
        <p class="text-gray-500 text-sm mt-4">加载中...</p>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="py-16 text-center">
        <p class="text-red-500 text-sm">{{ error }}</p>
        <button
          @click="loadAccounts"
          class="mt-4 px-4 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
        >
          重新加载
        </button>
      </div>

      <!-- 正常数据 -->
      <template v-else>
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-gray-50">
              <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b">ID</th>
              <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b">用户名</th>
              <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b">邮箱</th>
              <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b">角色</th>
              <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b">状态</th>
              <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b">创建时间</th>
              <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in filteredList"
              :key="item.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-4 py-4 text-sm text-gray-600 border-b">{{ item.id }}</td>
              <td class="px-4 py-4 text-sm text-gray-600 border-b">{{ item.username }}</td>
              <td class="px-4 py-4 text-sm text-gray-600 border-b">{{ item.email }}</td>
              <td class="px-4 py-4 border-b">
                <span
                  :class="[
                    'px-3 py-1 rounded text-xs',
                    item.role === 'admin' ? 'bg-red-50 text-red-500' :
                    item.role === 'user' ? 'bg-blue-50 text-blue-500' :
                    'bg-gray-100 text-gray-500'
                  ]"
                >
                  {{ item.role }}
                </span>
              </td>
              <td class="px-4 py-4 border-b">
                <span
                  :class="[
                    'px-3 py-1 rounded text-xs',
                    item.status === 'active' ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'
                  ]"
                >
                  {{ item.status === 'active' ? '启用' : '禁用' }}
                </span>
              </td>
              <td class="px-4 py-4 text-sm text-gray-600 border-b">{{ formatDate(item.createdAt) }}</td>
              <td class="px-4 py-4 border-b">
                <div class="flex gap-2">
                  <button
                    @click="handleEdit(item)"
                    class="px-3 py-1.5 bg-blue-50 text-blue-500 rounded text-xs hover:bg-blue-100 transition-colors"
                  >
                    编辑
                  </button>
                  <button
                    :class="[
                      'px-3 py-1.5 rounded text-xs transition-colors',
                      item.status === 'active'
                        ? 'bg-red-50 text-red-500 hover:bg-red-100'
                        : 'bg-green-50 text-green-500 hover:bg-green-100'
                    ]"
                    @click="handleToggleStatus(item)"
                  >
                    {{ item.status === 'active' ? '禁用' : '启用' }}
                  </button>
                  <button
                    @click="handleDelete(item)"
                    class="px-3 py-1.5 bg-red-50 text-red-500 rounded text-xs hover:bg-red-100 transition-colors"
                  >
                    删除
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="filteredList.length === 0 && !loading" class="py-16 text-center text-gray-400 text-sm">
          暂无数据
        </div>
      </template>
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

    <!-- 弹窗 -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]"
      @click.self="showModal = false"
    >
      <div class="bg-white rounded-lg w-[480px] max-w-[90%] max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center px-5 py-5 border-b">
          <h2 class="text-lg text-gray-800">{{ isEditing ? '编辑账户' : '新增账户' }}</h2>
          <button
            @click="showModal = false"
            class="text-2xl text-gray-400 hover:text-gray-600 transition-colors"
          >
            ×
          </button>
        </div>
        <form class="px-5 py-5 flex flex-col gap-4" @submit.prevent="handleSave">
          <div class="flex flex-col gap-2">
            <label class="text-sm text-gray-700 font-medium">用户名 *</label>
            <input
              v-model="formData.username"
              type="text"
              required
              class="px-2.5 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm text-gray-700 font-medium">邮箱 *</label>
            <input
              v-model="formData.email"
              type="email"
              required
              class="px-2.5 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm text-gray-700 font-medium">角色 *</label>
            <select
              v-model="formData.role"
              required
              class="px-2.5 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="admin">管理员</option>
              <option value="user">普通用户</option>
              <option value="guest">访客</option>
            </select>
          </div>
          <div v-if="!isEditing" class="flex flex-col gap-2">
            <label class="text-sm text-gray-700 font-medium">密码 *</label>
            <input
              v-model="formData.password"
              type="password"
              required
              class="px-2.5 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div class="flex justify-end gap-3 mt-2">
            <button
              type="button"
              @click="showModal = false"
              class="px-5 py-2 bg-white text-gray-600 border border-gray-300 rounded text-sm hover:border-blue-500 hover:text-blue-500 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              class="px-5 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
            >
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, toRefs, onMounted } from 'vue'

const state = reactive({
    searchText:'',
    statusFilter:'',
    currentPage: 1,
    pageSize:10,
    accounts:[],
    loading:false,
    error:null
}),{searchText,statusFilter,currentPage,pageSize,accounts,loading,error} = toRefs(state)

// 加载账户列表
const loadAccounts = async () => {
  loading.value = true
  error.value = null

  try {
    const result = await vipFetch('account/list', {
      method: 'GET'
    })
    accounts.value = result.data || []
    console.log('账户列表加载成功:', result)
  } catch (err) {
    error.value = err.message || '加载失败'
    useMessage?.error(error.value)
  } finally {
    loading.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  loadAccounts()
})

// 过滤后的列表
const filteredList = computed(() => {
  let list = accounts.value

  if (searchText.value) {
    const text = searchText.value.toLowerCase()
    list = list.filter(item =>
      item.username.toLowerCase().includes(text) ||
      item.email.toLowerCase().includes(text)
    )
  }

  if (statusFilter.value) {
    list = list.filter(item => item.status === statusFilter.value)
  }

  return list
})

const total = computed(() => filteredList.value.length)
const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

// 弹窗状态
const modalState = reactive({
  showModal: false,
  isEditing: false,
  formData: {
    id: null,
    username: '',
    email: '',
    role: 'user',
    password: ''
  }
}), { showModal, isEditing, formData } = toRefs(modalState)

// 新增
const handleAdd = () => {
  isEditing.value = false
  formData.value = {
    id: null,
    username: '',
    email: '',
    role: 'user',
    password: ''
  }
  showModal.value = true
}

// 编辑
const handleEdit = (item) => {
  isEditing.value = true
  Object.assign(formData.value, item)
  showModal.value = true
}

// 保存
const handleSave = async () => {
  try {
    if (isEditing.value) {
      // 更新账户
      await vipFetch('account/update', {
        method: 'POST',
        body: formData.value
      })
      const index = accounts.value.findIndex(i => i.id === formData.value.id)
      if (index !== -1) {
        Object.assign(accounts.value[index], formData.value)
      }
      useMessage?.success('更新成功')
    } else {
      // 新增账户
      const result = await vipFetch('account/create', {
        method: 'POST',
        body: formData.value
      })
      accounts.value.unshift({
        ...result.data || formData.value,
        id: result.data?.id || Date.now(),
        status: 'active',
        createdAt: new Date().toISOString().split('T')[0]
      })
      useMessage?.success('创建成功')
    }
    showModal.value = false
  } catch (err) {
    console.error('保存账户失败:', err)
    useMessage?.error(err.message || '保存失败')
  }
}

// 切换状态
const handleToggleStatus = async (item) => {
  try {
    const newStatus = item.status === 'active' ? 'inactive' : 'active'
    await vipFetch('account/status', {
      method: 'POST',
      body: {
        id: item.id,
        status: newStatus
      }
    })
    item.status = newStatus
    useMessage?.success(newStatus === 'active' ? '已启用' : '已禁用')
  } catch (err) {
    console.error('切换状态失败:', err)
    useMessage?.error(err.message || '操作失败')
  }
}

// 删除
const handleDelete = async (item) => {
  if (!confirm(`确定要删除 ${item.username} 吗?`)) {
    return
  }

  try {
    await vipFetch('account/delete', {
      method: 'POST',
      body: { id: item.id }
    })
    const index = accounts.value.findIndex(i => i.id === item.id)
    if (index !== -1) {
      accounts.value.splice(index, 1)
    }
    useMessage?.success('删除成功')
  } catch (err) {
    console.error('删除账户失败:', err)
    useMessage?.error(err.message || '删除失败')
  }
}

// 格式化日期
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN')
}
</script>



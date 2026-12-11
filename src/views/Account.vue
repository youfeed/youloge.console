<template>
  <div class="p-5 max-w-[1400px] mx-auto">
    <!-- 页面头部 -->
    <div class="flex justify-between items-center mb-5">
      <div>
        <h1 class="text-2xl font-semibold text-gray-800">账户管理</h1>
        <p class="text-sm text-gray-500 mt-1">开发者后台只读视图，信息变更需通过工单流程</p>
      </div>
      <span class="px-3 py-1.5 bg-blue-50 text-blue-600 rounded text-xs">只读</span>
    </div>

    <!-- 筛选栏：账户与状态 -->
    <div class="mb-5 bg-white p-4 rounded-lg shadow-sm">
      <div class="bg-gray-50 rounded-lg p-3">
        <div class="text-center text-sm text-gray-500 mb-2">账户与状态</div>
        <div class="flex items-center gap-3">
          <div class="flex flex-1 flex-wrap justify-end gap-2">
            <button
              v-for="option in normalStatusOptions"
              :key="option.value"
              type="button"
              @click="selectStatus(option.value)"
              :class="pillClass(option.value)"
            >
              {{ option.label }}
            </button>
          </div>
          <button
            type="button"
            @click="selectStatus('')"
            :class="pillClass('')"
          >
            全部
          </button>
          <div class="flex flex-1 flex-wrap justify-start gap-2">
            <button
              v-for="option in disabledStatusOptions"
              :key="option.value"
              type="button"
              @click="selectStatus(option.value)"
              :class="pillClass(option.value)"
            >
              {{ option.label }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 数据表格：固定高度，滚动到底自动加载下一页 -->
    <div class="bg-white rounded-lg shadow-sm overflow-hidden">
      <div v-if="loading && accounts.length === 0" class="py-16 text-center">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
        <p class="text-gray-500 text-sm mt-4">加载中...</p>
      </div>

      <div v-else-if="error && accounts.length === 0" class="py-16 text-center">
        <p class="text-red-500 text-sm">{{ error }}</p>
        <button
          @click="reloadAccounts"
          class="mt-4 px-4 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
        >
          重新加载
        </button>
      </div>

      <template v-else>
        <div ref="tableRef" class="h-[560px] overflow-auto" @scroll="handleScroll">
          <table class="w-full table-fixed border-collapse">
            <colgroup>
              <col class="w-32" />
              <col class="w-20" />
              <col class="w-56" />
              <col class="w-56" />
              <col class="w-24" />
              <col class="w-40" />
              <col class="w-24" />
            </colgroup>
            <thead>
              <tr class="sticky top-0 z-10 bg-gray-50">
                <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                  <div class="flex items-center gap-2">
                    <span>UUID</span>
                    <button
                      type="button"
                      title="按 UUID 单独搜索"
                      @click="openInfoSearch('uuid')"
                      class="w-6 h-6 flex items-center justify-center rounded bg-gray-100 text-gray-500 hover:bg-blue-50 hover:text-blue-500 text-xs transition-colors"
                    >
                      🔍
                    </button>
                  </div>
                </th>
                <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">头像</th>
                <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">
                  <div class="flex items-center gap-2">
                    <span>用户名</span>
                    <button
                      type="button"
                      title="按用户名单独搜索"
                      @click="openInfoSearch('name')"
                      class="w-6 h-6 flex items-center justify-center rounded bg-gray-100 text-gray-500 hover:bg-blue-50 hover:text-blue-500 text-xs transition-colors"
                    >
                      🔍
                    </button>
                  </div>
                </th>
                <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">邮箱</th>
                <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">状态</th>
                <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">创建时间</th>
                <th class="px-4 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-100">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in filteredList"
                :key="item.uuid"
                class="hover:bg-gray-50 transition-colors"
              >
                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100">{{ item.uuid }}</td>
                <td class="px-4 py-4 border-b border-gray-100">
                  <img
                    :src="useImage(item.avatar, 80)"
                    :alt="item.name"
                    class="w-10 h-10 rounded-full object-cover bg-gray-100"
                  />
                </td>
                <td class="px-4 py-4 border-b border-gray-100">
                  <div class="text-sm text-gray-800 truncate">{{ item.name }}</div>
                  <div class="text-xs text-gray-400 truncate">{{ item.user }}</div>
                </td>
                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100 truncate">{{ item.mail }}</td>
                <td class="px-4 py-4 border-b border-gray-100">
                  <span :class="getStatusClass(item.status)">
                    {{ getStatusText(item.status) }}
                  </span>
                </td>
                <td class="px-4 py-4 text-sm text-gray-600 border-b border-gray-100">{{ formatDate(item.created) }}</td>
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
                <td colspan="7" class="py-16 text-center text-gray-400 text-sm">暂无数据</td>
              </tr>
            </tbody>
          </table>

          <!-- 游标加载状态 -->
          <div v-if="loadingMore" class="py-4 text-center text-sm text-gray-500">加载中...</div>
          <div v-else-if="nextCursor" class="py-4 text-center text-xs text-gray-400">滚动到底部加载更多</div>
          <div v-else class="py-4 text-center text-xs text-gray-400">已加载全部数据</div>
        </div>
      </template>
    </div>

    <!-- 底部状态栏 -->
    <div class="mt-5 px-4 py-3 bg-white rounded-lg shadow-sm">
      <span class="text-sm text-gray-600">已加载 {{ accounts.length }} 条记录 · 游标自动加载</span>
    </div>

    <!-- 单账户查询弹窗 -->
    <div
      v-if="showInfoSearch"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]"
      @click.self="showInfoSearch = false"
    >
      <div class="bg-white rounded-lg w-[520px] max-w-[90%] max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center px-5 py-5 border-b">
          <h2 class="text-lg text-gray-800">{{ infoType === 'uuid' ? '按 UUID 搜索' : '按用户名搜索' }}</h2>
          <button
            @click="showInfoSearch = false"
            class="text-2xl text-gray-400 hover:text-gray-600 transition-colors"
          >
            ×
          </button>
        </div>
        <form class="px-5 py-5" @submit.prevent="handleInfoSearch">
          <div class="flex gap-2">
            <input
              v-model="infoKeyword"
              type="text"
              :placeholder="infoType === 'uuid' ? '输入 UUID' : '输入用户名'"
              class="flex-1 px-3 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              class="px-5 py-2.5 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
            >
              搜索
            </button>
          </div>
        </form>
        <div class="px-5 pb-5 text-xs text-gray-400">
          输入条件后点击搜索，结果将在详情弹窗中展示
        </div>
      </div>
    </div>

    <!-- 详情弹窗：只读 -->
    <div
      v-if="showDetail"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]"
      @click.self="showDetail = false"
    >
      <div class="bg-white rounded-lg w-[900px] max-w-[95%] max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center px-5 py-5 border-b border-gray-100">
          <h2 class="text-lg text-gray-800">账户详情</h2>
          <button
            @click="showDetail = false"
            class="text-2xl text-gray-400 hover:text-gray-600 transition-colors"
          >
            ×
          </button>
        </div>
        <div v-if="detailLoading" class="py-16 text-center text-sm text-gray-500">加载中...</div>
        <div v-else-if="detailError" class="py-16 text-center text-sm text-red-500">{{ detailError }}</div>
        <template v-else>
          <div class="grid grid-cols-2 gap-5 px-5 py-5 text-sm">
            <!-- 左侧：用户信息 -->
            <div class="space-y-4">
              <div class="flex items-center gap-4">
                <img
                  :src="useImage(currentItem.avatar, 80)"
                  :alt="currentItem.name"
                  class="w-16 h-16 rounded-full object-cover bg-gray-100"
                />
                <div>
                  <div class="font-medium text-gray-800">{{ currentItem.name || '-' }}</div>
                  <div class="text-xs text-gray-400">{{ currentItem.user || '-' }}</div>
                </div>
              </div>
              <div class="grid grid-cols-[90px_1fr] gap-y-2 text-gray-600">
                <span class="text-gray-400">UUID</span>
                <span>{{ currentItem.uuid || '-' }}</span>
                <span class="text-gray-400">邮箱</span>
                <span>{{ currentItem.mail || '-' }}</span>
                <span class="text-gray-400">状态</span>
                <span>{{ getStatusText(currentItem.status) }}</span>
                <span class="text-gray-400">创建时间</span>
                <span>{{ currentItem.created || '-' }}</span>
                <span class="text-gray-400">更新时间</span>
                <span>{{ currentItem.updated || '-' }}</span>
              </div>
              <div v-if="detailStats.length" class="pt-3 border-t border-gray-100">
                <div class="text-sm font-medium text-gray-700 mb-2">统计数据</div>
                <div class="grid grid-cols-2 gap-3">
                  <div v-for="stat in detailStats" :key="stat.key" class="bg-gray-50 rounded px-3 py-2">
                    <div class="text-xs text-gray-400">{{ stat.label }}</div>
                    <div class="text-sm text-gray-800 mt-1">{{ stat.value }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 右侧：操作日志 -->
            <div class="border-l border-gray-100 pl-5">
              <div class="flex items-center justify-between mb-3">
                <span class="text-sm font-medium text-gray-700">操作日志</span>
                <button
                  @click="loadDetailLogs(currentItem.uuid)"
                  class="text-xs text-blue-500 hover:text-blue-600"
                >
                  刷新
                </button>
              </div>
              <div v-if="detailLogsLoading" class="py-10 text-center text-xs text-gray-400">加载中...</div>
              <div v-else-if="detailLogs.length === 0" class="py-10 text-center text-xs text-gray-400">暂无日志</div>
              <div v-else class="space-y-3 max-h-80 overflow-y-auto pr-1">
                <div v-for="(log, index) in detailLogs" :key="log.id || index" class="bg-gray-50 rounded px-3 py-2">
                  <div class="flex justify-between text-xs text-gray-400">
                    <span>{{ formatTime(log.created || log.time) }}</span>
                    <span>{{ log.operator || log.user || '-' }}</span>
                  </div>
                  <div class="text-sm text-gray-700 mt-1">{{ log.action || '-' }}</div>
                  <div v-if="log.detail || log.remark" class="text-xs text-gray-500 mt-1">{{ log.detail || log.remark }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 底部操作栏 -->
          <div class="flex justify-between items-center gap-3 px-5 py-4 border-t border-gray-100 bg-gray-50">
            <div class="text-xs text-gray-400 leading-5">
              <div>· 创建管理工单需要有正当理由</div>
              <div>· 创建工单后需要多个开发者审核</div>
            </div>
            <div class="flex items-center gap-3">
              <select
                v-model="detailTicketType"
                class="px-3 py-2 border border-gray-300 rounded text-sm bg-white focus:outline-none focus:border-blue-500"
              >
                <option value="ban">封禁账户</option>
                <option value="disable">停用账户</option>
              </select>
              <button
                @click="openTicketFromDetail"
                class="px-4 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
              >
                创建工单
              </button>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- 工单弹窗：用于封禁等需要正当理由的操作 -->
    <div
      v-if="showTicket"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]"
      @click.self="showTicket = false"
    >
      <div class="bg-white rounded-lg w-[520px] max-w-[90%] max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center px-5 py-5 border-b">
          <h2 class="text-lg text-gray-800">发起工单</h2>
          <button
            @click="showTicket = false"
            class="text-2xl text-gray-400 hover:text-gray-600 transition-colors"
          >
            ×
          </button>
        </div>
        <form class="px-5 py-5 flex flex-col gap-4" @submit.prevent="handleTicketSubmit">
          <div class="text-sm text-gray-600">
            目标用户：<span class="font-medium">{{ ticketTarget.name || ticketTarget.user }}</span>
            <span class="ml-2 text-xs text-gray-400">ID {{ ticketTarget.uuid }}</span>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm text-gray-700 font-medium">工单类型 *</label>
            <select
              v-model="ticketForm.type"
              required
              class="px-2.5 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="ban">封禁账户</option>
              <option value="disable">停用账户</option>
            </select>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm text-gray-700 font-medium">正当理由 *</label>
            <textarea
              v-model="ticketForm.reason"
              rows="4"
              required
              placeholder="请说明违规事实与处理依据..."
              class="px-2.5 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
            ></textarea>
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
const router = useRouter();
const tableRef = ref(null);

const state = reactive({
    statusFilter: '',
    accounts: [],
    loading: false,
    loadingMore: false,
    error: null,
    perPage: 20,
    nextCursor: ''
}), { statusFilter, accounts, loading, loadingMore, error, perPage, nextCursor } = toRefs(state)

// 加载账户列表：append 为 true 时追加下一页
const loadAccounts = async (cursor = '', append = false) => {
  if (append) {
    if (loadingMore.value || !cursor) {
      return
    }
    loadingMore.value = true
  } else {
    loading.value = true
    error.value = null
  }

  try {
    const params = { method: 'GET', per_page: Number(perPage.value) || 20 }
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    if (cursor) {
      params.cursor = cursor
    }
    const result = await vipFetch('account/list', params)
    const list = result.data || []
    accounts.value = append ? [...accounts.value, ...list] : list
    nextCursor.value = result.next_cursor || ''
  } catch (err) {
    error.value = err.message || '加载失败'
    useMessage?.error(error.value)
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

// 重新加载：重置游标后从第一页开始
const reloadAccounts = () => {
  accounts.value = []
  nextCursor.value = ''
  error.value = null
  loadAccounts()
  nextTick(() => tableRef.value?.scrollTo({ top: 0 }))
}

// 选择账户与状态：重置列表并按 status 重新加载
const selectStatus = (value) => {
  if (statusFilter.value === value) {
    return
  }
  statusFilter.value = value
  reloadAccounts()
}

// 滚动到底部时自动加载下一页
const handleScroll = (event) => {
  const element = event.target
  if (loading.value || loadingMore.value || !nextCursor.value) {
    return
  }
  if (element.scrollTop + element.clientHeight >= element.scrollHeight - 48) {
    loadAccounts(nextCursor.value, true)
  }
}

// 页面加载时获取数据
onMounted(() => {
  loadAccounts()
})

// 列表数据：status 已由接口过滤
const filteredList = computed(() => accounts.value)

// 账户与状态选项：正数为正常类型，负数为对应禁用/封禁状态
const statusOptions = [
  { value: '', label: '全部' },
  { value: '1', label: '用户' },
  { value: '2', label: '群组' },
  { value: '3', label: '社群' },
  { value: '4', label: '话题' },
  { value: '5', label: '直播' },
  { value: '-1', label: '封禁用户' },
  { value: '-2', label: '禁用群组' },
  { value: '-3', label: '禁用社群' },
  { value: '-4', label: '禁用话题' },
  { value: '-5', label: '禁用直播' }
]

// 左右分组：正常类型在左，禁用类型在右
const normalStatusOptions = statusOptions.filter(option => Number(option.value) > 0)
const disabledStatusOptions = statusOptions.filter(option => Number(option.value) < 0)

// 胶囊样式
const pillClass = (value) => [
  'px-3 py-1.5 rounded-full text-xs transition-colors',
  statusFilter.value === value ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
]

// 状态文本
const getStatusText = (status) => {
  const statusMap = {
    1: '用户',
    2: '群组',
    3: '社群',
    4: '话题',
    5: '直播',
    '-1': '封禁用户',
    '-2': '禁用群组',
    '-3': '禁用社群',
    '-4': '禁用话题',
    '-5': '禁用直播'
  }
  return statusMap[Number(status)] || '未知'
}

// 状态样式：正数蓝色，负数红色
const getStatusClass = (status) => Number(status) < 0
  ? 'px-3 py-1 rounded text-xs bg-red-50 text-red-500'
  : 'px-3 py-1 rounded text-xs bg-blue-50 text-blue-500'

// 详情弹窗状态
const detailState = reactive({
  showDetail: false,
  currentItem: {},
  meta: {},
  logs: [],
  logsLoading: false,
  ticketType: 'ban',
  loading: false,
  error: ''
}), { showDetail, currentItem, meta: detailMeta, logs: detailLogs, logsLoading: detailLogsLoading, ticketType: detailTicketType, loading: detailLoading, error: detailError } = toRefs(detailState)

// 单账户查询弹窗状态
const infoState = reactive({
  showInfoSearch: false,
  type: 'uuid',
  keyword: ''
}), { showInfoSearch, type: infoType, keyword: infoKeyword } = toRefs(infoState)

// 常见统计字段中文映射
const statLabelMap = {
  article: '文章数',
  note: '笔记数',
  drive: '云盘数',
  video: '视频数',
  follow: '关注数',
  fans: '粉丝数',
  views: '浏览数',
  likes: '点赞数'
}

// 归一化账户详情：优先使用 info 字段
const normalizeAccountInfo = (result) => {
  const payload = result?.data || result || {}
  if (!payload || typeof payload !== 'object') {
    return {}
  }
  if (payload.info && typeof payload.info === 'object') {
    return payload.info
  }
  if (payload.user && typeof payload.user === 'object') {
    return payload.user
  }
  return payload
}

// 归一化统计数据：优先使用 metadata 字段
const normalizeAccountMeta = (result) => {
  const payload = result?.data || result || {}
  if (!payload || typeof payload !== 'object') {
    return {}
  }
  if (payload.metadata && typeof payload.metadata === 'object') {
    return payload.metadata
  }
  if (payload.stats && typeof payload.stats === 'object') {
    return payload.stats
  }
  if (payload.statistics && typeof payload.statistics === 'object') {
    return payload.statistics
  }
  return {}
}

// 统计数据：以卡片展示 metadata 中的标量字段
const detailStats = computed(() => Object.entries(detailMeta.value || {})
  .filter(([, value]) => value !== null && typeof value !== 'object')
  .map(([key, value]) => ({ key, label: statLabelMap[key] || key, value })))

// 工单弹窗状态
const ticketState = reactive({
  showTicket: false,
  target: {},
  form: { type: 'ban', reason: '' }
}), { showTicket, ticketTarget, ticketForm } = toRefs(ticketState)

// 加载账户操作日志
const loadDetailLogs = async (uuid) => {
  if (!uuid) {
    return
  }
  detailLogsLoading.value = true
  try {
    const result = await vipFetch('account/logger', { uuid })
    detailLogs.value = result?.data || result || []
  } catch (err) {
    detailLogs.value = []
  } finally {
    detailLogsLoading.value = false
  }
}

// 格式化时间
const formatTime = (value) => {
  if (!value) {
    return '-'
  }
  return new Date(String(value).replace(' ', 'T')).toLocaleString('zh-CN', { hour12: false })
}

// 加载账户详情并打开弹窗
const fetchAccountInfo = async (payload) => {
  detailLoading.value = true
  detailError.value = ''
  currentItem.value = {}
  detailMeta.value = {}
  detailLogs.value = []
  showDetail.value = true
  try {
    const result = await vipFetch('account/info', payload)
    currentItem.value = normalizeAccountInfo(result)
    detailMeta.value = normalizeAccountMeta(result)
    if (!currentItem.value || Object.keys(currentItem.value).length === 0) {
      detailError.value = '未查询到账户信息'
    } else if (currentItem.value.uuid) {
      loadDetailLogs(currentItem.value.uuid)
    }
  } catch (err) {
    detailError.value = err.message || '详情加载失败'
  } finally {
    detailLoading.value = false
  }
}

// 列表行查看详情：按 uuid 查询
const handleDetail = (item) => fetchAccountInfo({ uuid: item.uuid })

// 打开单账户查询弹窗
const openInfoSearch = (type) => {
  infoType.value = type
  infoKeyword.value = ''
  showInfoSearch.value = true
}

// 搜索后直接打开详情弹窗
const handleInfoSearch = () => {
  const keyword = infoKeyword.value.trim()
  if (!keyword) {
    useMessage?.error(infoType.value === 'uuid' ? '请输入 UUID' : '请输入用户名')
    return
  }
  const payload = infoType.value === 'uuid' ? { uuid: keyword } : { user: keyword }
  showInfoSearch.value = false
  fetchAccountInfo(payload)
}

// 查看主体日志
const handleLogger = (item) => {
  router.push({ path: '/account/logger', query: { uuid: item.uuid } })
}

// 发起工单
const handleTicket = (item) => {
  ticketTarget.value = item
  ticketForm.value = { type: 'ban', reason: '' }
  showTicket.value = true
}

// 从详情底部创建工单
const openTicketFromDetail = () => {
  ticketTarget.value = currentItem.value
  ticketForm.value = { type: detailTicketType.value, reason: '' }
  showDetail.value = false
  showTicket.value = true
}

// 提交工单
const handleTicketSubmit = async () => {
  const reason = (ticketForm.value.reason || '').trim()
  if (!reason) {
    useMessage?.error('请填写正当理由')
    return
  }
  try {
    await apiFetch('ticket/create', {
      subject: 'account',
      uuid: ticketTarget.value.uuid,
      type: ticketForm.value.type,
      reason
    })
    useMessage?.success('工单已提交')
    showTicket.value = false
  } catch (err) {
    useMessage?.error(err.message || '工单提交失败')
  }
}

// 格式化日期
const formatDate = (date) => {
  if (!date) {
    return ''
  }
  return new Date(String(date).replace(' ', 'T')).toLocaleDateString('zh-CN')
}
</script>


<template>
  <div class="p-5 max-w-[800px] mx-auto">
    <!-- 页面头部 -->
    <div class="mb-5">
      <h1 class="text-2xl font-semibold text-gray-800">部署配置</h1>
      <p class="text-gray-500 text-sm mt-1">配置 API KEY 和部署参数</p>
    </div>

    <!-- 配置表单 -->
    <div class="bg-white rounded-lg shadow-sm p-6">
      <form class="space-y-6" @submit.prevent="handleSave">
        <!-- API 配置 -->
        <div class="space-y-4">
          <h2 class="text-lg font-medium text-gray-800 pb-2 border-b">API 配置</h2>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-gray-700">YouPlus API KEY</label>
            <div class="flex gap-2">
              <input
                v-model="config.youplusKey"
                :type="showApiKey ? 'text' : 'password'"
                placeholder="请输入 YouPlus API KEY"
                class="flex-1 px-3 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
              />
              <button
                type="button"
                @click="showApiKey = !showApiKey"
                class="px-3 py-2.5 border border-gray-300 rounded hover:bg-gray-50 text-sm"
              >
                {{ showApiKey ? '隐藏' : '显示' }}
              </button>
            </div>
            <p class="text-xs text-gray-500">用于访问 YouPlus 服务的密钥</p>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-gray-700">自定义 API 地址</label>
            <input
              v-model="config.apiUrl"
              type="text"
              placeholder="https://api.example.com"
              class="px-3 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
            />
            <p class="text-xs text-gray-500">留空则使用默认 API 地址</p>
          </div>
        </div>

        <!-- 部署配置 -->
        <div class="space-y-4">
          <h2 class="text-lg font-medium text-gray-800 pb-2 border-b">部署配置</h2>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-gray-700">部署环境</label>
            <select
              v-model="config.environment"
              class="px-3 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm cursor-pointer"
            >
              <option value="development">开发环境</option>
              <option value="staging">测试环境</option>
              <option value="production">生产环境</option>
            </select>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-gray-700">超时时间 (秒)</label>
            <input
              v-model.number="config.timeout"
              type="number"
              min="1"
              max="300"
              class="px-3 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
            />
          </div>

          <div class="flex items-center gap-3">
            <input
              v-model="config.autoDeploy"
              type="checkbox"
              id="autoDeploy"
              class="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label for="autoDeploy" class="text-sm text-gray-700">自动部署</label>
            <p class="text-xs text-gray-500 ml-auto">保存后自动触发部署</p>
          </div>
        </div>

        <!-- 高级配置 -->
        <div class="space-y-4">
          <h2 class="text-lg font-medium text-gray-800 pb-2 border-b">高级配置</h2>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-gray-700">自定义 Headers</label>
            <textarea
              v-model="config.headers"
              rows="4"
              placeholder='{"Authorization": "Bearer token"}'
              class="px-3 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm font-mono"
            ></textarea>
            <p class="text-xs text-gray-500">JSON 格式的自定义请求头</p>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-gray-700">备注</label>
            <textarea
              v-model="config.remarks"
              rows="2"
              placeholder="配置说明..."
              class="px-3 py-2.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
            ></textarea>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="flex items-center justify-between pt-4 border-t">
          <button
            type="button"
            @click="handleTest"
            class="px-5 py-2.5 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors text-sm"
          >
            测试连接
          </button>
          <div class="flex gap-3">
            <button
              type="button"
              @click="handleReset"
              class="px-5 py-2.5 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors text-sm"
            >
              重置
            </button>
            <button
              type="submit"
              :disabled="loading"
              class="px-5 py-2.5 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ loading ? '保存中...' : '保存配置' }}
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, toRefs, ref } from 'vue'

const loading = ref(false)
const showApiKey = ref(false)

const configState = reactive({
  youplusKey: '',
  apiUrl: '',
  environment: 'development',
  timeout: 30,
  autoDeploy: false,
  headers: '',
  remarks: ''
}), { config } = toRefs({ config: configState })

// 加载配置
const loadConfig = () => {
  const saved = localStorage.getItem('deployConfig')
  if (saved) {
    try {
      const data = JSON.parse(saved)
      Object.assign(config.value, data)
    } catch (error) {
      console.error('加载配置失败:', error)
    }
  }
}

// 保存配置
const handleSave = () => {
  loading.value = true

  try {
    // 验证配置
    if (!config.value.youplusKey) {
      alert('请输入 YouPlus API KEY')
      return
    }

    // 保存到 localStorage
    localStorage.setItem('deployConfig', JSON.stringify(config.value))

    console.log('配置已保存:', config.value)
    useMessage?.success('配置保存成功')

    // 如果启用自动部署
    if (config.value.autoDeploy) {
      handleDeploy()
    }
  } catch (error) {
    console.error('保存配置失败:', error)
    useMessage?.error('保存配置失败')
  } finally {
    loading.value = false
  }
}

// 测试连接
const handleTest = () => {
  console.log('测试连接:', config.value)
  useMessage?.info('连接测试功能开发中...')
}

// 执行部署
const handleDeploy = () => {
  console.log('执行部署:', config.value)
  useMessage?.success('部署任务已创建')
}

// 重置配置
const handleReset = () => {
  if (confirm('确定要重置所有配置吗?')) {
    Object.assign(config.value, {
      youplusKey: '',
      apiUrl: '',
      environment: 'development',
      timeout: 30,
      autoDeploy: false,
      headers: '',
      remarks: ''
    })
    localStorage.removeItem('deployConfig')
    useMessage?.info('配置已重置')
  }
}

// 页面加载时读取配置
if (typeof window !== 'undefined') {
  loadConfig()
}
</script>


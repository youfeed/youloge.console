<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
    <div class="text-center">
      <!-- Logo -->
      <div class="mb-8">
        <h1 class="text-6xl font-bold text-white mb-4">Youloge</h1>
        <p class="text-white/80 text-lg">欢迎使用管理控制台</p>
      </div>

      <!-- 登录卡片 -->
      <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl max-w-md mx-auto">
        <div class="bg-white rounded-xl p-8">
          <h2 class="text-2xl font-semibold text-gray-800 mb-6">身份验证</h2>

          <div class="space-y-6">
            <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
              <div class="flex items-center gap-4">
                <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span class="text-2xl">👤</span>
                </div>
                <div class="text-left">
                  <p class="font-medium text-gray-800">管理员登录</p>
                  <p class="text-sm text-gray-500">仅支持管理员APIKEY</p>
                </div>
              </div>
              <!-- <div class="w-6 h-6 rounded-full border-2 border-gray-300"></div> -->
            </div>

          </div>
        </div>

        <!-- 点击触发区域 -->
        <button
          @click="handleLoginClick"
          class="mt-6 w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 active:scale-95"
        >
          立即登录
        </button>

        <p class="mt-4 text-white/70 text-sm">
          点击按钮开始身份验证流程
        </p>
      </div>

      <!-- 底部信息 -->
      <div class="mt-8 text-white/60 text-sm">
        <p>© 2024 Youloge Console. All rights reserved.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'

const router = useRouter()

// 触发登录弹窗
const handleLoginClick = () => {
  try {
    YouPlus().useLogin().then(result => {
        useStorage('youloge',result)
        useStorage('profile',result)
      console.log('登录结果:', result)
      useMessage.success('登录成功')
      router.push('/')
    }).catch(err => {
      console.error('登录失败:', err)
      useMessage.error(err.message || '登录失败')
    })
  } catch (error) {
    console.error('登录异常:', error)
    useMessage.error('登录服务不可用')
  }
}

onMounted(() => {
  console.log('登录页面已加载')
})
</script>


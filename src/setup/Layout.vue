<template>
  <div class="flex min-h-screen bg-gray-100">
    <!-- 侧边栏 -->
    <aside
      class="fixed left-0 top-0 bottom-0 z-100 bg-gray-900 text-white flex flex-col transition-all duration-300"
      :class="sidebarCollapsed ? 'w-16' : 'w-60'"
    >
      <div class="h-15 flex items-center justify-center border-b border-gray-700">
        <span class="font-bold tracking-wide">{{ sidebarCollapsed ? 'You' : 'Youloge' }}</span>
      </div>
      <nav class="flex-1 py-4 overflow-y-auto">
        <router-link
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          class="flex items-center px-5 py-3 text-gray-400 hover:text-white hover:bg-white/5 transition-all border-l-3 border-transparent hover:mb-1"
          :class="{ 'bg-white/10 border-blue-500 text-white': $route.path === item.path }"
        >
          <span class="text-lg min-w-6 text-center">{{ item.icon }}</span>
          <span v-if="!sidebarCollapsed" class="ml-3 text-sm">{{ item.label }}</span>
        </router-link>
      </nav>

      <!-- 用户信息 -->
      <div class="border-t border-gray-700 flex items-center p-4 gap-3" :class="sidebarCollapsed ? 'justify-center' : ''">
        <div class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold flex-shrink-0">
          {{ stateProfile?.name?.charAt(0)?.toUpperCase() || '👤' }}
        </div>
        <div v-if="!sidebarCollapsed" class="flex-1 min-w-0">
          <p class="text-sm font-medium text-white truncate">{{ stateProfile?.name || '用户' }}</p>
          <p class="text-xs text-gray-400">{{ getRoleText(stateProfile?.role) }}</p>
          <button
            @click="handleLogout"
            class="mt-3 w-full py-2 bg-white/10 text-red-400 border border-red-400 rounded-md text-xs hover:bg-red-400/20 hover:scale-105 transition-all"
          >
            退出登录
          </button>
        </div>
        <button
          v-else
          @click="handleLogout"
          class="absolute bottom-5 left-1/2 -translate-x-1/2 w-8 h-8 bg-white/10 rounded-full hover:bg-red-400/20 hover:scale-110 transition-all"
          title="退出登录"
        >
          🚪
        </button>
      </div>
    </aside>

    <!-- 主内容区 -->
    <div class="flex-1 flex flex-col transition-all duration-300" :class="sidebarCollapsed ? 'ml-16' : 'ml-60'">
      <!-- 顶部栏 -->
      <header class="h-15 bg-white shadow-sm flex items-center justify-between px-5 sticky top-0 z-99">
        <button
          @click="toggleSidebar"
          class="w-10 h-10 border-none bg-none cursor-pointer text-xl text-gray-600 hover:bg-gray-100 rounded transition-colors"
        >
          {{ sidebarCollapsed ? '☰' : '✕' }}
        </button>
        <div class="flex items-center gap-4">
          <span class="text-sm text-gray-800">{{ stateProfile?.name || '用户' }}</span>
        </div>
      </header>

      <!-- 内容区域 -->
      <main class="flex-1 p-5 overflow-y-auto">
        <router-view></router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
const sidebarCollapsed = ref(false)
const stateProfile = storeProfile()
const router = useRouter()
const { logout } = useAuth()

// 菜单项
const menuItems = [
  { path: '/', label: '首页', icon: '🏠' },
  { path: '/account', label: '账户管理', icon: '👤' },
  { path: '/material', label: '素材管理', icon: '📁' },
  { path: '/video', label: '视频管理', icon: '🎬' },
  { path: '/settings', label: '设置', icon: '⚙️' }
]

// 用户头像(从用户名生成)
// const userAvatar = computed(() => {
//   if (!stateProfile?.name) return '👤'
//   const name = stateProfile.name.charAt(0).toUpperCase()
//   return name
// })

// 获取角色文本
const getRoleText = (role) => {
  const roleMap = {
    admin: '管理员',
    user: '普通用户',
    guest: '访客'
  }
  return roleMap[role] || '用户'
}

// 切换侧边栏
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

// 退出登录
const handleLogout = async () => {
  if (confirm('确定要退出登录吗?')) {
    await logout()
    router.push('/login')
  }
}
</script>

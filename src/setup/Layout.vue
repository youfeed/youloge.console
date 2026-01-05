<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <aside class="sidebar" :class="{ collapsed: sidebarCollapsed }">
      <div class="logo">
        <span class="logo-text">{{sidebarCollapsed ? 'You' : 'Youloge'}}</span>
      </div>
      <nav class="nav-menu">
        <router-link
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ active: $route.path === item.path }"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span v-if="!sidebarCollapsed" class="nav-label">{{ item.label }}</span>
        </router-link>
      </nav>

      <!-- 用户信息 -->
      <div class="user-profile">
        <div class="user-avatar">
            <img :src="useImage(stateProfile?.avatar)" alt="" class="w-10 h-10">
        </div>
        <div v-if="!sidebarCollapsed" class="user-details">
          <p class="user-name">{{ stateProfile?.name || '用户' }}</p>
          <p class="user-role">{{ getRoleText(stateProfile?.role) }}</p>
        </div>
      </div>
    </aside>

    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 顶部栏 -->
      <header class="header">
        <button class="toggle-btn" @click="toggleSidebar">
          <span v-if="sidebarCollapsed">☰</span>
          <span v-else>✕</span>
        </button>
        <div class="header-right">
          <span class="user-info">{{ stateProfile.name }}</span>
        </div>
      </header>

      <!-- 内容区域 -->
      <main class="content">
        <router-view></router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const sidebarCollapsed = ref(false)
const stateProfile = storeProfile()

// 菜单项
const menuItems = [
  { path: '/', label: '首页', icon: '🏠' },
  { path: '/account', label: '账户管理', icon: '👤' },
  { path: '/material', label: '素材管理', icon: '📁' },
  { path: '/video', label: '视频管理', icon: '🎬' },
  { path: '/settings', label: '设置', icon: '⚙️' }
]

// 用户头像(从用户名生成)
const userAvatar = computed(() => {
  if (!stateProfile?.name) return '👤'
  const name = stateProfile.name.charAt(0).toUpperCase()
  return name
})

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
onMounted(()=>{
    console.log(stateProfile)
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f5f5;
}

/* 侧边栏 */
.sidebar {
  width: 240px;
  background: #1a1a1a;
  color: #fff;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 100;
}

.sidebar.collapsed {
  width: 64px;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #333;
}

.logo-text {
  font-size: 20px;
  font-weight: bold;
  letter-spacing: 1px;
}

/* 导航菜单 */
.nav-menu {
  flex: 1;
  padding: 16px 0;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: #999;
  text-decoration: none;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
  margin-bottom: 4px;
}

.nav-item:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.05);
}

.nav-item.active {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
  border-left-color: #1890ff;
}

.nav-icon {
  font-size: 18px;
  min-width: 24px;
  text-align: center;
}

.nav-label {
  margin-left: 12px;
  font-size: 14px;
}

/* 主内容区 */
.main-content {
  flex: 1;
  margin-left: 240px;
  display: flex;
  flex-direction: column;
  transition: margin-left 0.3s ease;
}

.sidebar.collapsed + .main-content {
  margin-left: 64px;
}

/* 顶部栏 */
.header {
  height: 60px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  position: sticky;
  top: 0;
  z-index: 99;
}

.toggle-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 20px;
  color: #666;
  border-radius: 4px;
  transition: background 0.2s ease;
}

.toggle-btn:hover {
  background: #f5f5f5;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  font-size: 14px;
  color: #333;
}

/* 内容区域 */
.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

/* 用户信息 */
.user-profile {
  margin-top: auto;
  padding: 16px 20px;
  border-top: 1px solid #333;
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  flex-shrink: 0;
}

.user-details {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  margin: 0 0 2px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-role {
  font-size: 12px;
  color: #999;
  margin: 0;
}

/* 侧边栏折叠时用户信息 */
.sidebar.collapsed .user-profile {
  padding: 16px 10px;
  justify-content: center;
}

.sidebar.collapsed .user-details {
  display: none;
}

/* 响应式 */
@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
  }

  .sidebar.show {
    transform: translateX(0);
  }

  .main-content {
    margin-left: 0;
  }

  .sidebar.collapsed + .main-content {
    margin-left: 0;
  }
}
</style>

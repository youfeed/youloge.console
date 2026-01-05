<template>
  <div class="dashboard">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <h1 class="welcome-title">欢迎回来, {{ stateProfile?.name || '用户' }}!</h1>
      <p class="welcome-desc">今天是 {{ currentDate }}, 祝您工作愉快</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon bg-blue-500">📊</div>
        <div class="stat-info">
          <p class="stat-value">128</p>
          <p class="stat-label">总账户</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-green-500">📁</div>
        <div class="stat-info">
          <p class="stat-value">1,024</p>
          <p class="stat-label">素材数量</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-purple-500">🎬</div>
        <div class="stat-info">
          <p class="stat-value">56</p>
          <p class="stat-label">视频数量</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-orange-500">🚀</div>
        <div class="stat-info">
          <p class="stat-value">3</p>
          <p class="stat-label">部署次数</p>
        </div>
      </div>
    </div>

    <!-- 快捷通道 -->
    <div class="quick-access">
      <h2 class="section-title">快捷通道</h2>
      <div class="quick-cards">
        <router-link
          v-for="item in quickItems"
          :key="item.path"
          :to="item.path"
          class="quick-card"
        >
          <div :class="['card-icon', item.bgColor]">
            <span class="text-3xl">{{ item.icon }}</span>
          </div>
          <div class="card-content">
            <h3 class="card-title">{{ item.title }}</h3>
            <p class="card-desc">{{ item.desc }}</p>
          </div>
        </router-link>
      </div>
    </div>

    <!-- 最近活动 -->
    <div class="recent-activity">
      <h2 class="section-title">最近活动</h2>
      <div class="activity-list">
        <div
          v-for="item in activities"
          :key="item.id"
          class="activity-item"
        >
          <div :class="['activity-dot', item.type]"></div>
          <div class="activity-content">
            <p class="activity-text">{{ item.text }}</p>
            <p class="activity-time">{{ item.time }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const stateProfile = storeProfile()

// 当前日期
const currentDate = computed(() => {
  const now = new Date()
  const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }
  return now.toLocaleDateString('zh-CN', options)
})

// 快捷通道
const quickItems = [
  {
    path: '/account',
    title: '账户管理',
    desc: '管理用户账户和权限',
    icon: '👤',
    bgColor: 'bg-blue-500'
  },
  {
    path: '/material',
    title: '素材管理',
    desc: '上传和管理媒体素材',
    icon: '📁',
    bgColor: 'bg-green-500'
  },
  {
    path: '/video',
    title: '视频管理',
    desc: '管理视频内容',
    icon: '🎬',
    bgColor: 'bg-purple-500'
  },
  {
    path: '/deploy',
    title: '部署配置',
    desc: '配置部署参数',
    icon: '🚀',
    bgColor: 'bg-orange-500'
  },
  {
    path: '/settings',
    title: '系统设置',
    desc: '修改系统配置',
    icon: '⚙️',
    bgColor: 'bg-gray-500'
  }
]

// 最近活动
const activities = ref([
  { id: 1, text: '创建了新账户 user@example.com', time: '10 分钟前', type: 'create' },
  { id: 2, text: '上传了 3 个新视频', time: '30 分钟前', type: 'upload' },
  { id: 3, text: '更新了部署配置', time: '1 小时前', type: 'update' },
  { id: 4, text: '删除了过期素材', time: '2 小时前', type: 'delete' },
  { id: 5, text: '启用了用户 guest1', time: '3 小时前', type: 'enable' }
])
</script>

<style scoped>
.dashboard {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

/* 欢迎区域 */
.welcome-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 40px;
  border-radius: 12px;
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
}

.welcome-title {
  font-size: 28px;
  font-weight: 600;
  margin: 0 0 10px 0;
}

.welcome-desc {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

/* 统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin: 0 0 4px 0;
}

.stat-label {
  font-size: 14px;
  color: #999;
  margin: 0;
}

/* 快捷通道 */
.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0 0 20px 0;
}

.quick-access {
  margin-bottom: 30px;
}

.quick-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.quick-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  gap: 20px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.quick-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.card-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.card-desc {
  font-size: 14px;
  color: #999;
  margin: 0;
}

/* 最近活动 */
.recent-activity {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.activity-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.activity-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 4px;
}

.activity-dot.create {
  background: #52c41a;
}

.activity-dot.upload {
  background: #1890ff;
}

.activity-dot.update {
  background: #faad14;
}

.activity-dot.delete {
  background: #ff4d4f;
}

.activity-dot.enable {
  background: #13c2c2;
}

.activity-content {
  flex: 1;
  min-width: 0;
}

.activity-text {
  font-size: 14px;
  color: #333;
  margin: 0 0 4px 0;
}

.activity-time {
  font-size: 12px;
  color: #999;
  margin: 0;
}
</style>

<template>
    <WaterMark>
        <!-- 未登录：开放页面直接渲染 -->
        <RouterView v-if="!isLogin" />
        <!-- 已登录：统一控制台布局（侧边栏 + 标题栏） -->
        <div v-else class="flex min-h-screen bg-gray-100">
            <aside
                class="fixed left-0 top-0 bottom-0 z-100 bg-white text-gray-700 border-r border-gray-200 flex flex-col transition-all duration-300"
                :class="sidebarCollapsed ? 'w-14' : 'w-52'"
            >
                <div class="h-15 flex items-center justify-center border-b border-gray-100 px-3">
                    <img src="/logo.svg" alt="Youloge" class="w-8 h-8 shrink-0" />
                    <span v-if="!sidebarCollapsed" class="ml-2 font-bold tracking-wide text-gray-800">Youloge</span>
                </div>
                <nav class="flex-1 py-4 overflow-y-auto">
                    <router-link
                        v-for="item in menuItems"
                        :key="item.path"
                        :to="item.path"
                        class="flex items-center px-3 py-3 text-gray-500 hover:text-blue-600 hover:bg-gray-50 transition-all border-l-3 border-transparent"
                        :class="{ 'bg-blue-50 border-blue-500 text-blue-600': $route.path === item.path }"
                    >
                        <AppIcon :name="item.icon" class="text-xl min-w-6" />
                        <span v-if="!sidebarCollapsed" class="ml-3 text-sm">{{ item.label }}</span>
                    </router-link>
                </nav>

                <!-- 用户信息 -->
                <div
                    class="relative border-t border-gray-100 flex items-center gap-2"
                    :class="sidebarCollapsed ? 'justify-center p-2' : 'p-3'"
                >
                    <div class="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold shrink-0">
                        {{ stateProfile?.name?.charAt(0)?.toUpperCase() || '👤' }}
                    </div>
                    <div v-if="!sidebarCollapsed" class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-gray-800 truncate">{{ stateProfile?.name || '用户' }}</p>
                        <p class="text-xs text-gray-400">{{ getRoleText(stateProfile?.role) }}</p>
                    </div>
                    <button
                        type="button"
                        class="flex items-center justify-center rounded text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                        :class="sidebarCollapsed ? 'absolute bottom-4 left-1/2 -translate-x-1/2 w-8 h-8' : 'ml-auto w-7 h-7'"
                        title="账户操作"
                        @click.stop="toggleUserMenu"
                    >
                        <AppIcon name="settings" class="text-lg" />
                    </button>

                    <!-- 账户操作菜单 -->
                    <div
                        v-if="showUserMenu"
                        class="absolute z-[110] overflow-hidden rounded-lg bg-white py-1 text-sm text-gray-700 shadow-xl ring-1 ring-black/5"
                        :class="sidebarCollapsed ? 'bottom-full left-1/2 mb-3 w-52 -translate-x-1/2' : 'bottom-full left-0 mb-2 w-full'"
                        @click.stop
                    >
                        <div class="px-4 py-2 text-xs text-gray-400 border-b border-gray-100 truncate">
                            {{ stateProfile?.name || '用户' }} · {{ getRoleText(stateProfile?.role) }}
                        </div>
                        <button
                            type="button"
                            class="flex w-full items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-gray-50"
                            @click="handleSwitchAccount"
                        >
                            <AppIcon name="sync" class="text-base text-gray-400" />
                            切换账户
                        </button>
                        <button
                            type="button"
                            class="flex w-full items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-gray-50"
                            @click="handleAccountManage"
                        >
                            <AppIcon name="person" class="text-base text-gray-400" />
                            账户管理
                        </button>
                        <div class="my-1 border-t border-gray-100"></div>
                        <button
                            type="button"
                            class="flex w-full items-center gap-2 px-4 py-2.5 text-left text-red-500 transition-colors hover:bg-red-50"
                            @click="handleLogout"
                        >
                            <AppIcon name="logout" class="text-base" />
                            退出登录
                        </button>
                    </div>
                </div>
            </aside>

            <!-- 主内容区 -->
            <div class="flex-1 flex flex-col transition-all duration-300" :class="sidebarCollapsed ? 'ml-14' : 'ml-52'">
                <header class="h-15 bg-white shadow-sm flex items-center justify-between px-5 sticky top-0 z-99">
                    <button
                        @click="toggleSidebar"
                        class="w-10 h-10 border-none bg-transparent cursor-pointer text-xl text-gray-600 hover:bg-gray-100 rounded"
                        :title="sidebarCollapsed ? '展开侧边栏' : '收起侧边栏'"
                    >
                        <AppIcon :name="toggleIcon" class="text-2xl" />
                    </button>
                    <div class="flex items-center gap-4">
                        <span class="text-sm text-gray-800">{{ stateProfile?.name || '用户' }}</span>
                    </div>
                </header>

                <main class="flex-1 p-5 overflow-y-auto">
                    <router-view></router-view>
                </main>
            </div>
        </div>
    </WaterMark>
</template>

<script setup>
// 根组件：按登录态切换布局，侧边栏与标题栏统一在此承载
const state = reactive({
    sidebarCollapsed: false,
    showUserMenu: false
});
const { sidebarCollapsed, showUserMenu } = toRefs(state);
const stateProfile = storeProfile();
const router = useRouter();
const route = useRoute();
const isLogin = computed(() => Boolean(stateProfile.uuid));

// 侧边栏折叠按钮图标
const toggleIcon = computed(() => sidebarCollapsed.value ? 'menu' : 'close');

// 控制台菜单项
const menuItems = [
    { path: '/', label: '首页', icon: 'home' },
    { path: '/account', label: '账户管理', icon: 'person' },
    { path: '/material', label: '素材管理', icon: 'folder' },
    { path: '/video', label: '视频管理', icon: 'movie' },
    { path: '/notes', label: '笔记管理', icon: 'description' },
    { path: '/article', label: '文章管理', icon: 'article' },
    { path: '/drive', label: '云盘管理', icon: 'cloud' },
    { path: '/keywords', label: '标签管理', icon: 'sell' }
];

// 角色文本映射
const getRoleText = (role) => {
    const roleMap = {
        admin: '管理员',
        user: '普通用户',
        guest: '访客'
    };
    return roleMap[role] || '用户';
};

// 切换侧边栏伸缩状态
const toggleSidebar = () => {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    closeUserMenu();
};

// 账户操作菜单开关
const toggleUserMenu = () => {
    state.showUserMenu = !state.showUserMenu;
};

const closeUserMenu = () => {
    state.showUserMenu = false;
};

// 清除会话并跳转登录
const clearSession = () => {
    useStorage('youloge', { expire: 0 });
    stateProfile.logout();
    router.push('/login');
};

// 切换账户：直接清除当前会话
const handleSwitchAccount = () => {
    closeUserMenu();
    clearSession();
};

// 账户管理：跳转账户管理页
const handleAccountManage = () => {
    closeUserMenu();
    router.push('/account');
};

// 退出登录：二次确认后清除会话
const handleLogout = () => {
    closeUserMenu();
    if (!confirm('确定要退出登录吗?')) {
        return;
    }
    clearSession();
};

// 点击空白处或按 Esc 关闭菜单
const handleDocumentClick = () => closeUserMenu();
const handleKeydown = (event) => {
    if (event.key === 'Escape') {
        closeUserMenu();
    }
};

onMounted(() => {
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
    document.removeEventListener('click', handleDocumentClick);
    document.removeEventListener('keydown', handleKeydown);
});

watch(() => route.path, closeUserMenu);
</script>

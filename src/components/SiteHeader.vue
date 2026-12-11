<template>
    <header class="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div class="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
            <router-link to="/" class="flex items-center gap-2">
                <div class="w-8 h-8 bg-blue-500 text-white rounded flex items-center justify-center font-bold">Y</div>
                <span class="font-semibold text-gray-900">Youloge 开发者控制台</span>
            </router-link>
            <nav class="flex items-center gap-6 text-sm">
                <router-link to="/deploy" class="text-gray-600 hover:text-blue-600">开发配置</router-link>
                <router-link to="/login" class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">登录控制台</router-link>
            </nav>
        </div>
    </header>
</template>

<script setup>
// 开放页面公共顶部导航
</script>

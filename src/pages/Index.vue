<template>
    <div class="min-h-screen bg-white text-gray-800">
        <!-- 顶部导航 -->
        <SiteHeader />

        <!-- 首屏介绍 -->
        <section class="bg-gray-50 border-b border-gray-200">
            <div class="max-w-6xl mx-auto px-5 py-20 grid md:grid-cols-2 gap-12 items-center">
                <div>
                    <span class="inline-block px-3 py-1 mb-5 text-xs text-blue-600 bg-blue-50 rounded-full">内容审核与开发者服务</span>
                    <h1 class="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">统一管理内容审核<br />与开发者配置</h1>
                    <p class="mt-6 text-gray-600 leading-relaxed">
                        Youloge 开发者控制台面向内容运营与审核人员，集中处理文章、视频、笔记等内容审核，
                        并提供关键词策略、接口参数与开发者配置的一站式管理。
                    </p>
                    <div class="mt-8 flex flex-wrap gap-3">
                        <router-link to="/login" class="px-6 py-3 bg-blue-500 text-white rounded font-medium hover:bg-blue-600">使用邮箱登录</router-link>
                        <a href="#features" class="px-6 py-3 border border-gray-300 text-gray-700 rounded hover:bg-gray-100">查看平台能力</a>
                    </div>
                    <p class="mt-4 text-xs text-gray-400">请使用拥有 APIKEY 的邮箱账户登录</p>
                </div>

                <!-- 控制台界面示意 -->
                <div class="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                    <div class="h-9 bg-gray-900 flex items-center px-4 gap-1.5">
                        <span class="w-2.5 h-2.5 rounded-full bg-red-400"></span>
                        <span class="w-2.5 h-2.5 rounded-full bg-yellow-400"></span>
                        <span class="w-2.5 h-2.5 rounded-full bg-green-400"></span>
                        <span class="ml-3 text-xs text-gray-400">console.youloge.com</span>
                    </div>
                    <div class="flex">
                        <div class="w-28 bg-gray-900 text-gray-400 text-xs py-4 px-3 space-y-3">
                            <p class="text-white">▦ 首页</p>
                            <p>◈ 文章审核</p>
                            <p>▶ 视频审核</p>
                            <p>▤ 审核笔记</p>
                            <p>⚙ 开发配置</p>
                        </div>
                        <div class="flex-1 p-5 space-y-3">
                            <div class="h-3 w-24 bg-gray-200 rounded"></div>
                            <div v-for="item in previewRows" :key="item.id" class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                                <div class="space-y-1.5">
                                    <div class="h-2.5 w-32 bg-gray-200 rounded"></div>
                                    <div class="h-2 w-20 bg-gray-100 rounded"></div>
                                </div>
                                <span class="text-xs px-2 py-1 rounded" :class="item.tone">{{ item.text }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- 平台能力 -->
        <section id="features" class="max-w-6xl mx-auto px-5 py-16">
            <div class="text-center mb-12">
                <h2 class="text-2xl font-semibold text-gray-900">平台能力</h2>
                <p class="mt-2 text-sm text-gray-500">覆盖内容审核、策略配置与开发者接入的完整链路</p>
            </div>
            <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
                <div v-for="feature in features" :key="feature.title" class="bg-white border border-gray-200 rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div class="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center text-xl mb-4">{{ feature.icon }}</div>
                    <h3 class="font-medium text-gray-800">{{ feature.title }}</h3>
                    <p class="mt-2 text-sm text-gray-500 leading-relaxed">{{ feature.desc }}</p>
                </div>
            </div>
        </section>

        <!-- 工作方式 -->
        <section id="workflow" class="bg-gray-50 border-y border-gray-200">
            <div class="max-w-6xl mx-auto px-5 py-16">
                <div class="text-center mb-12">
                    <h2 class="text-2xl font-semibold text-gray-900">工作方式</h2>
                    <p class="mt-2 text-sm text-gray-500">三步接入，快速开始审核工作</p>
                </div>
                <div class="grid md:grid-cols-3 gap-6">
                    <div v-for="(step, index) in steps" :key="step.title" class="flex gap-4">
                        <div class="w-9 h-9 shrink-0 bg-blue-500 text-white rounded-full flex items-center justify-center font-semibold">{{ index + 1 }}</div>
                        <div>
                            <h3 class="font-medium text-gray-800">{{ step.title }}</h3>
                            <p class="mt-2 text-sm text-gray-500 leading-relaxed">{{ step.desc }}</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- 行动区 -->
        <section class="max-w-6xl mx-auto px-5 py-16 text-center">
            <h2 class="text-2xl font-semibold text-gray-900">准备好开始了吗</h2>
            <p class="mt-2 text-sm text-gray-500">使用拥有 APIKEY 的邮箱登录，即可进入控制台</p>
            <router-link to="/login" class="inline-block mt-6 px-6 py-3 bg-blue-500 text-white rounded font-medium hover:bg-blue-600">立即登录</router-link>
        </section>

        <!-- 底部信息 -->
        <footer class="border-t border-gray-200 py-6 text-center text-xs text-gray-400">
            <p>© 2024 Youloge Console. All rights reserved.</p>
        </footer>
    </div>
</template>

<script setup>
const state = reactive({
    features: [
        { icon: '▤', title: '文章审核', desc: '集中查看待审文章，快速通过或驳回，并记录审核意见。' },
        { icon: '▶', title: '视频审核', desc: '审核视频内容与封面，管理发布状态与处理进度。' },
        { icon: '✎', title: '笔记审核', desc: '处理用户笔记内容，维护社区内容质量与规范。' },
        { icon: '⚑', title: '关键词审核', desc: '配置敏感关键词与匹配策略，支持命中预警与拦截。' }
    ],
    steps: [
        { title: '配置 APIKEY', desc: '在登录页填入开发者 APIKEY，配置将安全缓存在本地。' },
        { title: '邮箱登录', desc: '使用该 APIKEY 所属邮箱完成 OAuth2 授权登录。' },
        { title: '进入控制台', desc: '审核内容、维护关键词策略，并按需调整接口配置。' }
    ],
    previewRows: [
        { id: 1, text: '已通过', tone: 'bg-green-50 text-green-600' },
        { id: 2, text: '待审核', tone: 'bg-yellow-50 text-yellow-600' },
        { id: 3, text: '已驳回', tone: 'bg-red-50 text-red-600' }
    ]
});
const { features, steps, previewRows } = toRefs(state);
onMounted(() => {
    console.log(features);
})
</script>

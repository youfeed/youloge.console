<template>
    <Teleport :to="targetRef">
        <div class="fixed top-5 left-1/2 z-[99999] w-full max-w-sm -translate-x-1/2 px-4 flex flex-col items-center gap-2 select-none pointer-events-none" aria-live="polite">
            <TransitionGroup tag="div" name="message" class="w-full flex flex-col items-center gap-2">
                <div
                    v-for="item in messages"
                    :key="item.uuid"
                    class="pointer-events-auto w-full flex items-start gap-3 rounded-lg border bg-white px-4 py-3 shadow-md cursor-pointer transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-lg"
                    :class="getBoxClass(item.type)"
                    role="status"
                    @click="close(item.uuid)"
                >
                    <!-- 状态图标 -->
                    <span class="w-6 h-6 shrink-0 rounded-full flex items-center justify-center" :class="getBadgeClass(item.type)">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" :d="getIconPath(item.type)" />
                        </svg>
                    </span>
                    <!-- 消息内容 -->
                    <span class="flex-1 min-w-0 text-sm leading-5 break-words" :class="getTextClass(item.type)" v-html="item.content || '&nbsp;'"></span>
                    <!-- 关闭入口 -->
                    <span class="shrink-0 text-gray-300 text-sm leading-5 hover:text-gray-500" aria-hidden="true">×</span>
                </div>
            </TransitionGroup>
        </div>
    </Teleport>
</template>

<script setup>
// 响应式状态
const state = reactive({
    targetRef: 'body',
    messages: []
});
const { targetRef, messages } = toRefs(state);

// 存储所有定时器，方便组件卸载时清理
const timers = new Map();

// 各类型的样式配置
const typeStyles = {
    info: {
        box: 'border-blue-100',
        badge: 'bg-blue-50 text-blue-600',
        text: 'text-blue-800',
        icon: 'M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z'
    },
    success: {
        box: 'border-green-100',
        badge: 'bg-green-50 text-green-600',
        text: 'text-green-800',
        icon: 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    error: {
        box: 'border-red-100',
        badge: 'bg-red-50 text-red-600',
        text: 'text-red-800',
        icon: 'M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z'
    },
    warning: {
        box: 'border-yellow-100',
        badge: 'bg-yellow-50 text-yellow-600',
        text: 'text-yellow-800',
        icon: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z'
    }
};

// 获取类型样式，未知类型回退到 info
const getStyle = (type) => typeStyles[type] || typeStyles.info;
const getBoxClass = (type) => getStyle(type).box;
const getBadgeClass = (type) => getStyle(type).badge;
const getTextClass = (type) => getStyle(type).text;
const getIconPath = (type) => getStyle(type).icon;

// 关闭单个消息
const close = (uuid) => {
    if (timers.has(uuid)) {
        clearTimeout(timers.get(uuid));
        timers.delete(uuid);
    }
    const findIndex = state.messages.findIndex(item => item.uuid === uuid);
    if (findIndex !== -1) {
        state.messages.splice(findIndex, 1);
    }
};

// 销毁所有消息
const destroy = () => {
    timers.forEach(timer => clearTimeout(timer));
    timers.clear();
    state.messages.splice(0);
};

// 创建消息
const create = (options) => {
    const defaultOptions = {
        type: 'info', // info/success/error/warning
        content: '',
        duration: 3000, // 自动关闭时长，0表示不自动关闭
        target: 'body'
    };
    const mergeOptions = { ...defaultOptions, ...options };
    const uuid = crypto.randomUUID();
    mergeOptions.uuid = uuid;

    if (mergeOptions.duration > 0) {
        const timer = setTimeout(() => close(uuid), mergeOptions.duration);
        timers.set(uuid, timer);
    }

    state.messages.push(mergeOptions);
    state.targetRef = mergeOptions.target;

    return uuid;
};

// 组件卸载时清理资源
onUnmounted(() => {
    destroy();
});

// 暴露方法
defineExpose({ create, close, destroy });
</script>

<style scoped>
/* 过渡动画：仅做纵向位移动画，水平居中由外层容器负责 */
.message-enter-active,
.message-leave-active {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.message-enter-from {
    opacity: 0;
    transform: translateY(-8px) scale(0.96);
}

.message-leave-to {
    opacity: 0;
    transform: translateY(-8px) scale(0.96);
}

.message-move {
    transition: transform 0.3s ease;
}
</style>

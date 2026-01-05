<template>
    <Teleport :to="targetRef">
        <div
            class="fixed top-2.5 left-1/2 z-[99999] flex flex-col items-center justify-center select-none transform -translate-x-1/2">
            <TransitionGroup tag="div" name="message" mode="out-in">
                <div v-for="item in messages" :key="item.uuid"
                    class="relative m-1.5 min-w-[180px] cursor-pointer rounded-lg bg-white px-4 py-2.5 shadow-sm transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-md"
                    :class="[
                        getBgClass(item.type),
                        getTextClass(item.type),
                        'transform -translate-x-1/2'
                    ]" @click="close(item.uuid)">
                    <!-- 左侧状态竖线 -->
                    <div class="absolute left-0 top-1 bottom-1 w-1 rounded" :class="getBorderClass(item.type)"></div>
                    <!-- 消息内容 -->
                    <div class="ml-2" v-html="item.content || '&nbsp;'"></div>
                </div>
            </TransitionGroup>
        </div>
    </Teleport>
</template>

<script setup>
import { reactive, toRefs, onUnmounted } from 'vue'

// 响应式状态
const state = reactive({
    targetRef: 'body',
    messages: []
})
const { targetRef, messages } = toRefs(state)

// 存储所有定时器，方便组件卸载时清理
const timers = new Map()

// 根据类型获取背景色类名
const getBgClass = (type) => {
    const bgMap = {
        info: 'bg-blue-50',
        success: 'bg-green-50',
        error: 'bg-red-50',
        warning: 'bg-yellow-50'
    }
    return bgMap[type] || bgMap.info
}

// 根据类型获取文字色类名
const getTextClass = (type) => {
    const textMap = {
        info: 'text-blue-600',
        success: 'text-green-600',
        error: 'text-red-600',
        warning: 'text-yellow-600'
    }
    return textMap[type] || textMap.info
}

// 根据类型获取左侧竖线色类名
const getBorderClass = (type) => {
    const borderMap = {
        info: 'bg-blue-500',
        success: 'bg-green-500',
        error: 'bg-red-500',
        warning: 'bg-yellow-500'
    }
    return borderMap[type] || borderMap.info
}

// 关闭单个消息
const close = (uuid) => {
    // 清除对应的定时器
    if (timers.has(uuid)) {
        clearTimeout(timers.get(uuid))
        timers.delete(uuid)
    }
    // 移除消息
    const findIndex = state.messages.findIndex(item => item.uuid === uuid)
    if (findIndex !== -1) {
        state.messages.splice(findIndex, 1)
    }
}

// 销毁所有消息
const destroy = () => {
    // 清除所有定时器
    timers.forEach(timer => clearTimeout(timer))
    timers.clear()
    // 清空消息列表
    state.messages = []
}

// 创建消息
const create = (options) => {
    console.log(2222, options)
    // 默认配置
    const defaultOptions = {
        type: 'info', // info/success/error/warning
        content: '',
        duration: 3000, // 自动关闭时长，0表示不自动关闭
        target: 'body'
    }

    const mergeOptions = { ...defaultOptions, ...options }
    const uuid = crypto.randomUUID()
    mergeOptions.uuid = uuid

    // 设置自动关闭定时器
    if (mergeOptions.duration > 0) {
        const timer = setTimeout(() => close(uuid), mergeOptions.duration)
        timers.set(uuid, timer)
    }

    // 添加消息
    state.messages.push(mergeOptions)
    state.targetRef = mergeOptions.target

    return uuid
}

// 组件卸载时清理资源
onUnmounted(() => {
    destroy()
})

// 暴露方法
defineExpose({ create, close, destroy })
</script>

<style scoped>
/* 过渡动画 */
.message-enter-active,
.message-leave-active {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.message-enter-from {
    opacity: 0;
    transform: translate(-50%, 8px);
}

.message-leave-to {
    opacity: 0;
    transform: translate(-50%, -8px);
}

.message-move {
    transition: transform 0.3s ease;
}
</style>
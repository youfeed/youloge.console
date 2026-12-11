<template>
    <span
        class="inline-flex w-[1em] h-[1em] shrink-0 leading-none [&>svg]:block [&>svg]:w-full [&>svg]:h-full"
        aria-hidden="true"
        v-html="svg"
    ></span>
</template>

<script setup>
// 图标组件：统一从 src/assets/icons 加载本地 SVG，按文件名匹配图标
const props = defineProps({
    name: {
        type: String,
        required: true
    }
});

const iconModules = import.meta.glob('../assets/icons/*.svg', {
    query: '?raw',
    import: 'default',
    eager: true
});

const state = reactive({
    icons: Object.keys(iconModules).reduce((icons, path) => {
        const name = path.split('/').pop().replace('.svg', '');
        icons[name] = iconModules[path];
        return icons;
    }, {})
});

// 当前图标的 SVG 源码，未找到时留空
const svg = computed(() => state.icons[props.name] || '');
</script>

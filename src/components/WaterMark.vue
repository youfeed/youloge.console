<template>
    <div ref="watermarkRef" class="watermark-container">
        <slot />
    </div>
</template>

<script setup>
// 水印组件：默认展示站点文案，已登录时展示当前用户 UUID 与用户名
const props = defineProps({
    text: {
        type: String,
        default: 'Youloge.com'
    },
    fontSize: {
        type: Number,
        default: 16
    },
    fontColor: {
        type: String,
        default: 'rgba(0, 0, 0, 0.1)'
    },
    gap: {
        type: Array,
        default: () => [100, 100]
    },
    rotate: {
        type: Number,
        default: -30
    },
    zIndex: {
        type: Number,
        default: 9999
    },
    width: {
        type: Number,
        default: 200
    },
    height: {
        type: Number,
        default: 100
    }
});

const stateProfile = storeProfile();
const watermarkRef = ref(null);
let watermarkEl = null;
let watermarkBlobUrl = null;
let watermarkBlob = null;

// 已登录时使用用户 UUID + user 生成水印文案
const watermarkText = computed(() => {
    if (!stateProfile.uuid) {
        return props.text;
    }
    const user = stateProfile.user || '';
    return user ? `${stateProfile.uuid}+${user}` : `${stateProfile.uuid}`;
});

// 生成水印 Blob URL
const createWatermarkBlob = () => {
    const text = watermarkText.value;
    const font = `${props.fontSize}px sans-serif`;
    const radians = Math.abs((props.rotate * Math.PI) / 180);

    // 先测量文字，按旋转后的实际占位计算瓦片尺寸，避免 UUID + user 被截断
    const measureCtx = document.createElement('canvas').getContext('2d');
    measureCtx.font = font;
    const textWidth = Math.ceil(measureCtx.measureText(text).width);
    const rotateWidth = textWidth * Math.cos(radians) + props.fontSize * Math.sin(radians);
    const rotateHeight = textWidth * Math.sin(radians) + props.fontSize * Math.cos(radians);
    const tileWidth = Math.max(props.gap[0], props.width, Math.ceil(rotateWidth) + 24);
    const tileHeight = Math.max(props.gap[1], props.height, Math.ceil(rotateHeight) + 16);

    const canvas = document.createElement('canvas');
    canvas.width = tileWidth;
    canvas.height = tileHeight;
    const ctx = canvas.getContext('2d');

    ctx.translate(tileWidth / 2, tileHeight / 2);
    ctx.rotate((props.rotate * Math.PI) / 180);
    ctx.font = font;
    ctx.fillStyle = props.fontColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 0);

    return new Promise((resolve) => {
        canvas.toBlob((blob) => {
            const blobUrl = URL.createObjectURL(blob);
            resolve({ blobUrl, blob, tileWidth, tileHeight });
        }, 'image/png');
    });
};

// 创建水印元素
const renderWatermark = async () => {
    if (!watermarkRef.value) {
        return;
    }

    // 释放旧的 Blob URL
    if (watermarkBlobUrl) {
        URL.revokeObjectURL(watermarkBlobUrl);
    }

    const { blobUrl, blob, tileWidth, tileHeight } = await createWatermarkBlob();
    watermarkBlobUrl = blobUrl;
    watermarkBlob = blob;

    watermarkEl = document.createElement('div');
    watermarkEl.className = 'watermark-layer';
    watermarkEl.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        pointer-events: none;
        z-index: ${props.zIndex};
        background-image: url(${blobUrl});
        background-repeat: repeat;
        background-size: ${tileWidth}px ${tileHeight}px;
    `;

    watermarkRef.value.style.position = 'relative';
    watermarkRef.value.appendChild(watermarkEl);
};

// 移除水印
const removeWatermark = () => {
    if (watermarkEl && watermarkEl.parentNode) {
        watermarkEl.parentNode.removeChild(watermarkEl);
        watermarkEl = null;
    }
    // 释放 Blob URL
    if (watermarkBlobUrl) {
        URL.revokeObjectURL(watermarkBlobUrl);
        watermarkBlobUrl = null;
    }
};

// 防止水印被移除
const observeWatermark = () => {
    if (!watermarkRef.value) {
        return;
    }

    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.removedNodes.forEach((node) => {
                if (node === watermarkEl || node.contains?.(watermarkEl)) {
                    removeWatermark();
                    renderWatermark();
                }
            });
        });
    });

    observer.observe(watermarkRef.value, {
        childList: true,
        subtree: true
    });

    return observer;
};

let observer = null;

onMounted(async () => {
    await renderWatermark();
    observer = observeWatermark();
});

onBeforeUnmount(() => {
    removeWatermark();
    if (observer) {
        observer.disconnect();
    }
});

// 监听登录信息与配置项变化后重新渲染水印
watch(
    () => [
        watermarkText.value,
        props.fontSize,
        props.fontColor,
        [...props.gap],
        props.rotate,
        props.zIndex,
        props.width,
        props.height
    ],
    async () => {
        removeWatermark();
        await renderWatermark();
    }
);
</script>

<style scoped>
.watermark-container {
    position: relative;
    width: 100%;
    height: 100%;
}
</style>

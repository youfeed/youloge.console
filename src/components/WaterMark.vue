<template>
  <div ref="watermarkRef" class="watermark-container">
    <slot />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'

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
})

const watermarkRef = ref(null)
let watermarkEl = null
let watermarkBlobUrl = null
let watermarkBlob = null

// 生成水印 Blob URL
const createWatermarkBlob = () => {
  const canvas = document.createElement('canvas')
  canvas.width = props.width
  canvas.height = props.height
  const ctx = canvas.getContext('2d')

  ctx.rotate((props.rotate * Math.PI) / 180)
  ctx.font = `${props.fontSize}px sans-serif`
  ctx.fillStyle = props.fontColor
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(props.text, props.width / 2, props.height / 2)

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      const blobUrl = URL.createObjectURL(blob)
      resolve({ blobUrl, blob })
    }, 'image/png')
  })
}

// 创建水印元素
const renderWatermark = async () => {
  if (!watermarkRef.value) return

  // 释放旧的 Blob URL
  if (watermarkBlobUrl) {
    URL.revokeObjectURL(watermarkBlobUrl)
  }

  const { blobUrl, blob } = await createWatermarkBlob()
  watermarkBlobUrl = blobUrl
  watermarkBlob = blob

  watermarkEl = document.createElement('div')
  watermarkEl.className = 'watermark-layer'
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
    background-size: ${props.gap[0]}px ${props.gap[1]}px;
  `

  watermarkRef.value.style.position = 'relative'
  watermarkRef.value.appendChild(watermarkEl)
}

// 移除水印
const removeWatermark = () => {
  if (watermarkEl && watermarkEl.parentNode) {
    watermarkEl.parentNode.removeChild(watermarkEl)
    watermarkEl = null
  }
  // 释放 Blob URL
  if (watermarkBlobUrl) {
    URL.revokeObjectURL(watermarkBlobUrl)
    watermarkBlobUrl = null
  }
}

// 防止水印被移除
const observeWatermark = () => {
  if (!watermarkRef.value) return

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.removedNodes.forEach((node) => {
        if (node === watermarkEl || node.contains?.(watermarkEl)) {
          removeWatermark()
          renderWatermark()
        }
      })
    })
  })

  observer.observe(watermarkRef.value, {
    childList: true,
    subtree: true
  })

  return observer
}

let observer = null

onMounted(async () => {
  await renderWatermark()
  observer = observeWatermark()
})

onBeforeUnmount(() => {
  removeWatermark()
  if (observer) {
    observer.disconnect()
  }
})

// 监听 props 变化重新渲染
watch(
  () => [props.text, props.fontSize, props.fontColor, props.gap, props.rotate],
  async () => {
    removeWatermark()
    await renderWatermark()
  }
)
</script>

<style scoped>
.watermark-container {
  position: relative;
  width: 100%;
  height: 100%;
}
</style>

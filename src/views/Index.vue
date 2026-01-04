<template>
  <h1>{{ title }}</h1>
</template>
<script setup>
const props = defineProps({
  title: {
    type: String,
    default: '首页',
  },
})
</script>
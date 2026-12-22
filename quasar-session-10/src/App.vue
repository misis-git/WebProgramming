<script setup>
import { onMounted } from 'vue'
import { useUiStore } from './stores/ui'

const uiStore = useUiStore()
uiStore.applyTheme()

onMounted(() => {
  uiStore.applyTheme()
})
</script>

<template>
  <router-view />
</template>

<script setup>
import { useTheme } from '@/composables/useTheme'

const { initTheme } = useTheme()
initTheme()
</script>

<template>
  <router-view />
</template>

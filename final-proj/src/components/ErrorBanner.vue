<script setup>
defineProps({
  message: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['retry'])
</script>

<template>
  <q-banner rounded class="bg-negative text-white q-mb-md">
    <template #avatar>
      <q-icon name="error_outline" />
    </template>

    <div>{{ message }}</div>

    <template #action>
      <q-btn
        flat
        color="white"
        icon="refresh"
        label="Повторить"
        no-caps
        @click="emit('retry')"
      />
    </template>
  </q-banner>
</template>

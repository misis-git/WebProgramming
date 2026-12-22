<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const MAX_ATTEMPTS = 3
const LOCK_DURATION_SECONDS = 10

const username = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)
const failedAttempts = ref(0)
const lockSecondsLeft = ref(0)

const isLocked = computed(() => lockSecondsLeft.value > 0)

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

let lockTimer = null

function clearLockTimer() {
  if (lockTimer !== null) {
    clearInterval(lockTimer)
    lockTimer = null
  }
}

function startLockout() {
  clearLockTimer()
  lockSecondsLeft.value = LOCK_DURATION_SECONDS
  lockTimer = setInterval(() => {
    lockSecondsLeft.value -= 1
    if (lockSecondsLeft.value <= 0) {
      clearLockTimer()
      lockSecondsLeft.value = 0
      failedAttempts.value = 0
    }
  }, 1000)
}

onBeforeUnmount(clearLockTimer)

async function onSubmit() {
  if (loading.value || isLocked.value) return

  errorMessage.value = ''
  loading.value = true
  try {
    await auth.login(username.value, password.value)
    failedAttempts.value = 0
    clearLockTimer()
    lockSecondsLeft.value = 0
    const redirectTo =
      typeof route.query.redirect === 'string' &&
      route.query.redirect.startsWith('/')
        ? route.query.redirect
        : '/students'
    router.push(redirectTo)
  } catch (err) {
    errorMessage.value = err?.message || 'Ошибка входа'
    failedAttempts.value += 1
    if (failedAttempts.value >= MAX_ATTEMPTS) {
      startLockout()
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <q-page class="flex flex-center">
    <q-card flat bordered class="login-card">
      <q-card-section>
        <div class="text-h6">Вход в систему</div>
      </q-card-section>

      <q-form @submit="onSubmit" class="q-gutter-md q-pa-md q-pt-none">
        <q-input
          v-model="username"
          label="Логин"
          outlined
          autofocus
          :disable="loading || isLocked"
          :rules="[(v) => (v && v.trim().length > 0) || 'Введите логин']"
        />
        <q-input
          v-model="password"
          label="Пароль"
          type="password"
          outlined
          :disable="loading || isLocked"
          :rules="[(v) => !!v || 'Введите пароль']"
        />

        <div v-if="errorMessage" class="text-negative text-body2">
          {{ errorMessage }}
        </div>

        <div v-if="isLocked" class="text-caption text-warning-adaptive">
          Слишком много неудачных попыток. Повторите через {{ lockSecondsLeft }} с.
        </div>

        <q-btn
          :label="isLocked ? `Подождите (${lockSecondsLeft} с)` : 'Войти'"
          type="submit"
          color="primary"
          class="full-width"
          :loading="loading"
          :disable="loading || isLocked"
        />
      </q-form>
    </q-card>
  </q-page>
</template>

<style scoped>
.login-card {
  width: 340px;
  max-width: 95vw;
}
</style>

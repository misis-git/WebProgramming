<script setup>
import { shallowRef, computed, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '../stores/auth'
import { API_URL } from '../constants'

const MAX_ATTEMPTS = 3
const LOCK_DURATION_SECONDS = 10

const $q = useQuasar()
const username = shallowRef('')
const password = shallowRef('')
const errorMessage = shallowRef('')
const loading = shallowRef(false)
const failedAttempts = shallowRef(0)
const lockSecondsLeft = shallowRef(0)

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
    const redirect = route.query.redirect
    const redirectTo =
      typeof redirect === 'string' &&
      redirect.startsWith('/') &&
      !redirect.startsWith('//')
        ? redirect
        : '/students'
    router.push(redirectTo)
  } catch (err) {
    errorMessage.value = err?.message || 'Ошибка входа'
    if (err?.code === 'INVALID_CREDENTIALS') {
      failedAttempts.value += 1
      if (failedAttempts.value >= MAX_ATTEMPTS) {
        startLockout()
      }
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <q-page class="flex flex-center q-pa-md">
    <q-card flat bordered class="login-card">
      <q-card-section>
        <div class="text-h6">Вход в систему</div>
        <div class="text-caption text-muted">
          Student Management System
        </div>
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

        <q-banner
          v-if="errorMessage"
          dense
          rounded
          :class="$q.dark.isActive ? 'bg-red-10 text-red-2' : 'bg-red-1 text-negative'"
        >
          <template #avatar>
            <q-icon name="error_outline" />
          </template>
          <div class="text-body2">{{ errorMessage }}</div>
        </q-banner>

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

      <q-separator />

      <q-card-section class="text-caption text-muted q-gutter-xs">
        <div>
          Учебный вход: <strong>teacher</strong> / <strong>12345</strong>
        </div>
        <div class="api-url">
          API: <code>{{ API_URL }}</code>
        </div>
        <div>
          Без запущенного JSON Server вход вернёт сообщение о недоступности сервера;
          раздел <router-link :to="{ name: 'about' }">«О проекте»</router-link> доступен без авторизации.
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<style scoped>
.login-card {
  width: 380px;
  max-width: 95vw;
}

.api-url {
  word-break: break-all;
}
</style>

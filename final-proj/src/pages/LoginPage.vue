<script setup>
import { shallowRef } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/authStore'
import { useTheme } from '@/composables/useTheme'

const router = useRouter()
const route = useRoute()
const $q = useQuasar()
const authStore = useAuthStore()
const { isDark, toggleTheme } = useTheme()

const username = shallowRef('')
const password = shallowRef('')
const showPassword = shallowRef(false)

const requiredRule = [(val) => Boolean(val && val.trim()) || 'Обязательное поле']

function handleLogin() {
  const ok = authStore.login(username.value, password.value)
  if (!ok) {
    $q.notify({
      type: 'negative',
      message: 'Неверный логин или пароль. Попробуйте admin / 123456',
    })
    return
  }

  $q.notify({
    type: 'positive',
    message: `Добро пожаловать, ${authStore.userName}!`,
  })

  const redirectPath =
    typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : { name: 'movies' }

  router.push(redirectPath)
}

function fillDemoCredentials() {
  username.value = 'admin'
  password.value = '123456'
}
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="flex flex-center q-pa-md">
        <q-btn
          flat
          round
          :icon="isDark ? 'light_mode' : 'dark_mode'"
          :aria-label="isDark ? 'Светлая тема' : 'Тёмная тема'"
          class="theme-toggle"
          @click="toggleTheme"
        />

        <q-card flat bordered class="login-card">
          <q-card-section class="text-center">
            <q-avatar color="primary" text-color="white" icon="local_movies" size="56px" />
            <h1 class="text-h5 q-mt-md q-mb-xs">Кинотека</h1>
            <div class="text-caption text-grey-7">
              Войдите, чтобы управлять каталогом фильмов
            </div>
          </q-card-section>

          <q-card-section>
            <q-form class="q-gutter-md" @submit.prevent="handleLogin">
              <q-input
                v-model="username"
                label="Логин"
                outlined
                dense
                lazy-rules
                :rules="requiredRule"
                autocomplete="username"
              >
                <template #prepend>
                  <q-icon name="person" />
                </template>
              </q-input>

              <q-input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                label="Пароль"
                outlined
                dense
                lazy-rules
                :rules="requiredRule"
                autocomplete="current-password"
              >
                <template #prepend>
                  <q-icon name="lock" />
                </template>
                <template #append>
                  <q-icon
                    :name="showPassword ? 'visibility_off' : 'visibility'"
                    class="cursor-pointer"
                    @click="showPassword = !showPassword"
                  />
                </template>
              </q-input>

              <q-btn
                type="submit"
                color="primary"
                label="Войти"
                unelevated
                no-caps
                class="full-width"
              />
            </q-form>
          </q-card-section>

          <q-separator />

          <q-card-section class="row items-center justify-between text-caption text-grey-7">
            <div>Демо-доступ: <strong>admin</strong> / <strong>123456</strong></div>
            <q-btn
              flat
              dense
              size="sm"
              color="primary"
              label="Заполнить"
              no-caps
              @click="fillDemoCredentials"
            />
          </q-card-section>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<style scoped>
.login-card {
  width: 380px;
  max-width: 95vw;
}

.theme-toggle {
  position: fixed;
  top: 16px;
  right: 16px;
}
</style>

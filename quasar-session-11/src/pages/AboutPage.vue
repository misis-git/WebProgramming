<script setup>
import { useAuthStore } from '../stores/auth'
import { API_URL } from '../constants'

const auth = useAuthStore()

const stackItems = [
  { icon: 'layers', title: 'Vue 3 + Quasar 2', caption: 'Composition API (<script setup>), адаптивные макеты и тёмная тема' },
  { icon: 'storage', title: 'Pinia (students, auth, ui)', caption: 'Централизованное состояние, вычисляемая статистика и сохранение в localStorage' },
  { icon: 'alt_route', title: 'Vue Router (hash-история)', caption: 'Защита маршрутов через meta.requiresAuth и совместимость с GitHub Pages' },
  { icon: 'api', title: 'Модуль src/api/ + Axios', caption: `Настраиваемый адрес API через переменную окружения (${API_URL})` },
]
</script>

<template>
  <q-page padding>
    <q-card flat bordered class="about-card">
      <q-card-section>
        <div class="text-h5 q-mb-sm">О проекте «Студенты»</div>
        <p class="text-body1 q-mb-none">
          Учебное SPA-приложение <strong>Student Management System</strong> для учёта
          студентов, просмотра статистики успеваемости, фильтрации и редактирования оценок
          через REST API (JSON Server).
        </p>
      </q-card-section>

      <q-separator />

      <q-list separator>
        <q-item v-for="item in stackItems" :key="item.title">
          <q-item-section avatar>
            <q-icon :name="item.icon" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-weight-medium">{{ item.title }}</q-item-label>
            <q-item-label caption class="api-caption">{{ item.caption }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>

      <q-separator />

      <q-card-actions class="q-pa-md q-gutter-sm">
        <q-btn
          v-if="auth.isAuthenticated"
          color="primary"
          icon="home"
          label="На главную"
          :to="{ name: 'home' }"
        />
        <q-btn
          v-else
          color="primary"
          icon="login"
          label="Войти в систему"
          :to="{ name: 'login' }"
        />
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<style scoped>
.about-card {
  max-width: 720px;
}

.api-caption {
  word-break: break-word;
}
</style>

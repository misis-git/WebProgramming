<script setup>
import { shallowRef, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/authStore'
import { useMoviesStore } from '@/stores/moviesStore'
import { useTheme } from '@/composables/useTheme'

const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()
const moviesStore = useMoviesStore()
const { userName } = storeToRefs(authStore)
const { totalCount, unwatchedCount } = storeToRefs(moviesStore)
const { isDark, toggleTheme } = useTheme()

const leftDrawerOpen = shallowRef(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

const navLinks = computed(() => [
  {
    title: 'Каталог фильмов',
    icon: 'movie',
    to: { name: 'movies' },
    badge: totalCount.value || null,
  },
  {
    title: 'Списки просмотра',
    icon: 'bookmarks',
    to: { name: 'watchlist' },
    badge: unwatchedCount.value || null,
  },
  {
    title: 'Статистика',
    icon: 'bar_chart',
    to: { name: 'stats' },
    badge: null,
  },
])

function handleLogout() {
  authStore.logout()
  $q.notify({
    type: 'info',
    message: 'Вы вышли из учётной записи',
  })
  router.push({ name: 'login' })
}

onMounted(() => {
  if (!moviesStore.hasLoadedAll) {
    moviesStore.fetchMovies()
  }
})
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Меню"
          @click="toggleLeftDrawer"
        />

        <q-icon name="local_movies" size="26px" class="q-ml-sm" />
        <q-toolbar-title>Кинотека</q-toolbar-title>

        <q-btn
          flat
          dense
          round
          :icon="isDark ? 'light_mode' : 'dark_mode'"
          :aria-label="isDark ? 'Светлая тема' : 'Тёмная тема'"
          @click="toggleTheme"
        >
          <q-tooltip>{{ isDark ? 'Светлая тема' : 'Тёмная тема' }}</q-tooltip>
        </q-btn>

        <q-chip
          v-if="userName"
          dense
          color="white"
          text-color="primary"
          icon="person"
          class="q-ml-sm gt-xs"
        >
          {{ userName }}
        </q-chip>

        <q-btn
          flat
          dense
          icon="logout"
          label="Выйти"
          no-caps
          class="q-ml-sm"
          @click="handleLogout"
        />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered :width="250">
      <q-list padding>
        <q-item-label header>Навигация</q-item-label>

        <q-item
          v-for="link in navLinks"
          :key="link.to.name"
          :to="link.to"
          clickable
        >
          <q-item-section avatar>
            <q-icon :name="link.icon" />
          </q-item-section>

          <q-item-section>{{ link.title }}</q-item-section>

          <q-item-section v-if="link.badge !== null" side>
            <q-badge color="primary" :label="link.badge" rounded />
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

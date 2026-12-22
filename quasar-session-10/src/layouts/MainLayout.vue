<script setup>
import { computed, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'

const $q = useQuasar()
const store = useStudentsStore()
const auth = useAuthStore()
const uiStore = useUiStore()
const router = useRouter()

watch(
  () => auth.isAuthenticated,
  (authenticated) => {
    if (authenticated && !store.loaded) {
      store.loadStudents()
    }
  },
  { immediate: true },
)

const themeOptions = [
  { value: 'light', label: 'Светлая', icon: 'light_mode' },
  { value: 'dark', label: 'Тёмная', icon: 'dark_mode' },
  { value: 'auto', label: 'Авто (системная)', icon: 'brightness_auto' },
]

const currentThemeIcon = computed(() => {
  const found = themeOptions.find((o) => o.value === uiStore.themeMode)
  return found ? found.icon : 'brightness_auto'
})

const leftDrawerOpen = shallowRef(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

function onLogout() {
  auth.logout()
  router.push({ name: 'login' })
}

const links = [
  { title: 'Главная', icon: 'home', to: '/', exact: true },
  { title: 'Студенты', icon: 'people', to: '/students', exact: false },
  { title: 'О проекте', icon: 'info', to: '/about', exact: false },
]
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Меню"
          @click="toggleLeftDrawer"
        />
        <q-toolbar-title class="ellipsis">
          Занятие 10. Дизайн и адаптивность
        </q-toolbar-title>

        <q-btn
          flat
          round
          dense
          :icon="currentThemeIcon"
          aria-label="Тема оформления"
          class="q-mr-xs"
        >
          <q-menu>
            <q-list style="min-width: 190px">
              <q-item-label header>Тема оформления</q-item-label>
              <q-item
                v-for="opt in themeOptions"
                :key="opt.value"
                clickable
                v-close-popup
                :active="uiStore.themeMode === opt.value"
                active-class="nav-item-active"
                @click="uiStore.setThemeMode(opt.value)"
              >
                <q-item-section avatar>
                  <q-icon :name="opt.icon" />
                </q-item-section>
                <q-item-section>{{ opt.label }}</q-item-section>
                <q-item-section v-if="uiStore.themeMode === opt.value" side>
                  <q-icon name="check" color="primary" size="18px" />
                </q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>

        <template v-if="auth.isAuthenticated">
          <div class="row items-center q-gutter-xs q-mr-sm gt-xs">
            <q-icon name="person" size="20px" />
            <span>{{ auth.user?.name }}</span>
          </div>
          <q-btn
            flat
            icon="logout"
            :label="$q.screen.gt.xs ? 'Выйти' : ''"
            aria-label="Выйти"
            @click="onLogout"
          />
        </template>
        <q-btn
          v-else
          flat
          icon="login"
          :label="$q.screen.gt.xs ? 'Войти' : ''"
          aria-label="Войти"
          :to="{ name: 'login' }"
        />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item-label header>Навигация</q-item-label>

        <q-item
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :exact="link.exact"
          clickable
          v-ripple
          active-class="nav-item-active"
        >
          <q-item-section avatar>
            <q-icon :name="link.icon" />
          </q-item-section>
          <q-item-section>{{ link.title }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <q-banner
        v-if="auth.isAuthenticated && store.error"
        :class="$q.dark.isActive ? 'bg-red-10 text-red-2' : 'bg-red-1 text-negative'"
      >
        {{ store.error }}
        <template #action>
          <q-btn
            flat
            label="Обновить данные"
            :disable="store.busy"
            @click="store.loadStudents()"
          />
        </template>
      </q-banner>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

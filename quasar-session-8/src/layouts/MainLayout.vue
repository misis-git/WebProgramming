<script setup>
import { shallowRef, onMounted } from 'vue'
import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
onMounted(() => store.loadStudents())

const leftDrawerOpen = shallowRef(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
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
        <q-toolbar-title>Занятие 8. Работа с API</q-toolbar-title>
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
          active-class="bg-blue-1 text-primary"
        >
          <q-item-section avatar>
            <q-icon :name="link.icon" />
          </q-item-section>
          <q-item-section>{{ link.title }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <q-banner v-if="store.error" class="bg-red-1 text-negative">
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

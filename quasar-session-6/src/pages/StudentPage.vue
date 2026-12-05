<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  students,
  PASS_GRADE,
  isStudentPassed,
  getStudentStatus,
} from '../data/students'

const REDIRECT_SECONDS = 3

const route = useRoute()
const router = useRouter()

const studentId = computed(() => Number(route.params.id))

const currentIndex = computed(() =>
  students.findIndex((item) => item.id === studentId.value)
)

const student = computed(() =>
  currentIndex.value !== -1 ? students[currentIndex.value] : null
)

const prevStudent = computed(() =>
  currentIndex.value > 0 ? students[currentIndex.value - 1] : null
)

const nextStudent = computed(() =>
  currentIndex.value !== -1 && currentIndex.value < students.length - 1
    ? students[currentIndex.value + 1]
    : null
)

const passed = computed(() =>
  student.value ? isStudentPassed(student.value.grade) : false
)

const statusLabel = computed(() =>
  student.value ? getStudentStatus(student.value.grade) : ''
)

watch(
  () => route.params.id,
  (_id, _prev, onCleanup) => {
    if (student.value) return

    const timeoutId = setTimeout(() => {
      router.push('/students')
    }, REDIRECT_SECONDS * 1000)

    onCleanup(() => {
      clearTimeout(timeoutId)
    })
  },
  { immediate: true }
)

function goBackToList() {
  router.push('/students')
}

function goToStudent(targetStudent) {
  if (!targetStudent) return
  router.push({ name: 'student', params: { id: targetStudent.id } })
}
</script>

<template>
  <q-page padding>
    <q-btn
      flat
      color="primary"
      icon="arrow_back"
      label="Назад к списку"
      class="q-mb-md"
      @click="goBackToList"
    />

    <q-card v-if="student" flat bordered class="student-card">
      <q-card-section>
        <div class="row items-center justify-between q-gutter-sm">
          <div>
            <div class="text-overline text-grey-7">
              Студент #{{ student.id }}
            </div>
            <div class="text-h4 q-mt-xs">{{ student.name }}</div>
          </div>

          <q-chip
            :color="passed ? 'positive' : 'negative'"
            text-color="white"
            :icon="passed ? 'check_circle' : 'cancel'"
          >
            {{ statusLabel }}
          </q-chip>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section class="q-gutter-sm">
        <div class="text-body1">
          Оценка:
          <q-badge
            :color="passed ? 'positive' : 'negative'"
            :label="student.grade"
            class="q-ml-xs"
          />
          <span class="text-caption text-grey-7 q-ml-sm">
            (порог сдачи: {{ PASS_GRADE }} баллов)
          </span>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-actions align="between" class="q-pa-md">
        <q-btn
          outline
          color="primary"
          icon="chevron_left"
          label="Предыдущий"
          :disable="!prevStudent"
          @click="goToStudent(prevStudent)"
        />
        <q-btn
          outline
          color="primary"
          icon-right="chevron_right"
          label="Следующий"
          :disable="!nextStudent"
          @click="goToStudent(nextStudent)"
        />
      </q-card-actions>
    </q-card>

    <q-banner v-else rounded class="bg-negative text-white error-banner">
      <template #avatar>
        <q-icon name="error_outline" />
      </template>
      <div class="text-subtitle1">
        Студент с ID «{{ route.params.id }}» не найден.
      </div>
      <div class="text-body2">
        Автоматический переход к списку студентов через {{ REDIRECT_SECONDS }} сек.
      </div>
    </q-banner>
  </q-page>
</template>

<style scoped>
.student-card,
.error-banner {
  max-width: 600px;
}
</style>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students'
import {
  PASS_GRADE,
  MAX_GRADE,
  GRADE_BOOST_STEP,
  isStudentPassed,
  getStudentStatus,
  getEnrollmentStatusLabel,
  getEnrollmentStatusColor,
  getEnrollmentStatusTextColor,
} from '../constants'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()

const store = useStudentsStore()
const { students, loading, saving, loaded, busy, error } = storeToRefs(store)

const VALID_TABS = ['info', 'grades', 'history']
const tab = ref('info')

function normalizeTab(value) {
  return typeof value === 'string' && VALID_TABS.includes(value) ? value : 'info'
}

watch(
  () => route.query.tab,
  (queryTab) => {
    tab.value = normalizeTab(queryTab)
  },
  { immediate: true },
)

function onTabChange(nextTab) {
  const normalized = normalizeTab(nextTab)
  tab.value = normalized
  if (route.query.tab !== normalized) {
    router.replace({ query: { ...route.query, tab: normalized } })
  }
}

const studentId = computed(() => Number(route.params.id))

const student = computed(
  () => students.value.find((item) => item.id === studentId.value) || null,
)

const passed = computed(() =>
  student.value ? isStudentPassed(student.value.grade) : false,
)

const statusLabel = computed(() =>
  student.value ? getStudentStatus(student.value.grade) : '',
)

const isMaxGrade = computed(() =>
  student.value ? student.value.grade >= MAX_GRADE : true,
)

const historyEntries = computed(() => {
  if (!student.value) return []
  const s = student.value
  const entries = [
    {
      id: 'enrolled',
      icon: 'event',
      color: 'primary',
      title: 'Зачисление',
      caption: `${s.enrollmentDate || 'Дата не указана'} · Группа ${s.group || 'не указана'}`,
    },
    {
      id: 'status',
      icon: 'school',
      color: getEnrollmentStatusColor(s.status),
      title: `Статус обучения: ${getEnrollmentStatusLabel(s.status)}`,
      caption:
        s.status === 'expelled' && s.expelledReason
          ? `Причина: ${s.expelledReason}`
          : s.status === 'leave' && s.leaveEndDate
            ? `Отпуск до ${s.leaveEndDate}`
            : 'Актуальный статус студента',
    },
    {
      id: 'grade',
      icon: 'grade',
      color: isStudentPassed(s.grade) ? 'positive' : 'negative',
      title: `Текущая оценка: ${s.grade}`,
      caption: `Итог: ${getStudentStatus(s.grade)} (порог сдачи ${PASS_GRADE})`,
    },
  ]
  return entries
})

async function onIncreaseGrade() {
  if (!student.value) return
  const result = await store.increaseGrade(student.value.id, GRADE_BOOST_STEP)
  if (!result) return

  if (!result.ok) {
    $q.notify({
      type: 'negative',
      message: store.error || 'Не удалось обновить оценку',
    })
    return
  }

  if (result.updated) {
    $q.notify({
      type: 'positive',
      message: `Оценка повышена до ${result.grade}`,
    })
  } else {
    $q.notify({
      type: 'info',
      message: `Достигнут максимум (${MAX_GRADE})`,
    })
  }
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
      :to="{ name: 'students' }"
    />

    <q-spinner v-if="loading" color="primary" size="40px" />

    <q-card v-else-if="!loaded" flat bordered class="student-card q-pa-lg text-center">
      <q-icon name="cloud_off" size="40px" color="grey-6" class="q-mb-sm" />
      <div class="text-subtitle1 q-mb-xs">
        {{ error ? 'Сервер API недоступен' : 'Данные ещё не загружены' }}
      </div>
      <div class="text-body2 text-muted q-mb-md">
        {{ error || 'Нажмите «Повторить загрузку», чтобы открыть карточку студента.' }}
      </div>
      <q-btn
        color="primary"
        icon="refresh"
        label="Повторить загрузку"
        :loading="loading"
        :disable="busy"
        @click="store.loadStudents()"
      />
    </q-card>

    <q-card v-else-if="student" flat bordered class="student-card">
      <q-card-section>
        <div class="row items-center justify-between q-gutter-sm">
          <div>
            <div class="text-overline text-muted">
              ID: {{ student.id }}
            </div>
            <div
              class="q-mt-xs student-name"
              :class="$q.screen.xs ? 'text-h5' : 'text-h4'"
            >
              {{ student.name }}
            </div>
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

      <q-tabs
        :model-value="tab"
        align="justify"
        active-color="primary"
        indicator-color="primary"
        outside-arrows
        mobile-arrows
        :dense="$q.screen.xs"
        @update:model-value="onTabChange"
      >
        <q-tab name="info" icon="info" label="Информация" />
        <q-tab name="grades" icon="grade" label="Оценки" />
        <q-tab name="history" icon="history" label="История" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="tab" animated>
        <q-tab-panel name="info" class="q-gutter-sm">
          <div class="text-subtitle1">
            Группа: {{ student.group || 'Не указана' }}
          </div>
          <div class="text-subtitle1">
            Дата поступления: {{ student.enrollmentDate || 'Не указана' }}
          </div>
          <div class="row items-center q-gutter-sm">
            <span class="text-subtitle1">Статус обучения:</span>
            <q-badge
              :color="getEnrollmentStatusColor(student.status)"
              :text-color="getEnrollmentStatusTextColor(student.status)"
            >
              {{ getEnrollmentStatusLabel(student.status) }}
            </q-badge>
          </div>
          <div
            v-if="student.status === 'expelled' && student.expelledReason"
            class="text-body2 text-negative"
          >
            Причина отчисления: {{ student.expelledReason }}
          </div>
          <div
            v-if="student.status === 'leave' && student.leaveEndDate"
            class="text-body2 text-warning-adaptive"
          >
            Академический отпуск до: {{ student.leaveEndDate }}
          </div>
        </q-tab-panel>

        <q-tab-panel name="grades" class="q-gutter-md">
          <div class="row items-center justify-between q-gutter-sm">
            <div class="text-body1">
              Оценка:
              <q-badge
                :color="passed ? 'positive' : 'negative'"
                :label="student.grade"
                class="q-ml-xs"
              />
              <span class="text-caption text-muted q-ml-sm">
                (порог сдачи: {{ PASS_GRADE }}, максимум: {{ MAX_GRADE }})
              </span>
            </div>

            <q-btn
              color="positive"
              icon="trending_up"
              :label="`Повысить оценку на ${GRADE_BOOST_STEP}`"
              :loading="saving"
              :disable="isMaxGrade || busy || !loaded"
              @click="onIncreaseGrade"
            />
          </div>
        </q-tab-panel>

        <q-tab-panel name="history" class="q-pa-none">
          <q-list separator>
            <q-item v-for="entry in historyEntries" :key="entry.id">
              <q-item-section avatar>
                <q-icon :name="entry.icon" :color="entry.color" />
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ entry.title }}</q-item-label>
                <q-item-label caption>{{ entry.caption }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <q-banner v-else rounded class="bg-negative text-white error-banner">
      <template #avatar>
        <q-icon name="error_outline" />
      </template>
      <div class="text-subtitle1">
        Студент с ID {{ route.params.id }} не найден.
      </div>
    </q-banner>
  </q-page>
</template>

<style scoped>
.student-card,
.error-banner {
  max-width: 680px;
}

.student-name {
  word-break: break-word;
}
</style>

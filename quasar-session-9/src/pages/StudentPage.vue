<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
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
} from '../constants'

const $q = useQuasar()
const route = useRoute()

const store = useStudentsStore()
const { students, loading, saving, loaded, busy } = storeToRefs(store)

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

    <div v-else-if="!loaded" class="text-body1 text-grey-7">
      Данные ещё не загружены.
    </div>

    <q-card v-else-if="student" flat bordered class="student-card">
      <q-card-section>
        <div class="row items-center justify-between q-gutter-sm">
          <div>
            <div class="text-overline text-grey-7">
              ID: {{ student.id }}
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
        <div class="text-subtitle1">
          Группа: {{ student.group || 'Не указана' }}
        </div>
        <div class="text-subtitle1">
          Дата поступления: {{ student.enrollmentDate || 'Не указана' }}
        </div>
        <div class="row items-center q-gutter-sm">
          <span class="text-subtitle1">Статус обучения:</span>
          <q-badge :color="getEnrollmentStatusColor(student.status)">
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
          class="text-body2 text-warning-9"
        >
          Академический отпуск до: {{ student.leaveEndDate }}
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section class="q-gutter-sm">
        <div class="row items-center justify-between q-gutter-sm">
          <div class="text-body1">
            Оценка:
            <q-badge
              :color="passed ? 'positive' : 'negative'"
              :label="student.grade"
              class="q-ml-xs"
            />
            <span class="text-caption text-grey-7 q-ml-sm">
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
      </q-card-section>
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
  max-width: 640px;
}
</style>

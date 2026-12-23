<script setup>
import { reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import {
  GROUP_OPTIONS,
  ENROLLMENT_STATUS_OPTIONS,
  getEnrollmentStatusLabel,
} from '../constants'

const $q = useQuasar()

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  student: { type: Object, default: null },
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['save'])

const step = ref(1)
const step1Form = ref(null)
const step2Form = ref(null)

const form = reactive({
  name: '',
  grade: '',
  group: '',
  enrollmentDate: '',
  status: 'active',
  expelledReason: '',
  leaveEndDate: '',
})

watch(show, (isOpen) => {
  if (!isOpen) return
  step.value = 1
  Object.assign(form, {
    name: props.student?.name ?? '',
    grade: props.student?.grade ?? '',
    group: props.student?.group ?? '',
    enrollmentDate: props.student?.enrollmentDate ?? '',
    status: props.student?.status ?? 'active',
    expelledReason: props.student?.expelledReason ?? '',
    leaveEndDate: props.student?.leaveEndDate ?? '',
  })
})

function todayIso() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const nameRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа',
]

const gradeRules = [
  (val) => (val !== '' && val !== null) || 'Введите оценку',
  (val) => (Number(val) >= 0 && Number(val) <= 100) || 'Оценка от 0 до 100',
]

const groupRules = [(val) => !!val || 'Выберите группу']

const enrollmentDateRules = [
  (val) => !!val || 'Укажите дату поступления',
  (val) => /^\d{4}-\d{2}-\d{2}$/.test(val) || 'Формат ГГГГ-ММ-ДД',
  (val) => val <= todayIso() || 'Дата не может быть в будущем',
]

const expelledReasonRules = [
  (val) => {
    if (form.status !== 'expelled') return true
    return (val && val.trim().length > 0) || 'Укажите причину отчисления'
  },
]

const leaveEndDateRules = [
  (val) => {
    if (form.status !== 'leave') return true
    return !!val || 'Укажите дату окончания отпуска'
  },
  (val) => {
    if (form.status !== 'leave' || !val) return true
    return /^\d{4}-\d{2}-\d{2}$/.test(val) || 'Формат ГГГГ-ММ-ДД'
  },
  (val) => {
    if (form.status !== 'leave' || !val || !form.enrollmentDate) return true
    return (
      val > form.enrollmentDate ||
      'Дата окончания отпуска должна быть позже даты поступления'
    )
  },
]

async function goToStep2() {
  const valid = await step1Form.value?.validate()
  if (valid) step.value = 2
}

async function goToStep3() {
  const valid = await step2Form.value?.validate()
  if (valid) step.value = 3
}

function onSubmit() {
  if (props.saving) return
  emit('save', {
    name: form.name.trim(),
    grade: Number(form.grade),
    group: form.group,
    enrollmentDate: form.enrollmentDate,
    status: form.status,
    expelledReason: form.status === 'expelled' ? form.expelledReason.trim() : '',
    leaveEndDate: form.status === 'leave' ? form.leaveEndDate : '',
  })
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card class="dialog-card">
      <q-card-section class="row items-center justify-between">
        <div class="text-h6">
          {{ student ? 'Редактирование' : 'Новый студент' }}
        </div>
        <q-btn
          flat
          round
          dense
          icon="close"
          aria-label="Закрыть"
          v-close-popup
          :disable="saving"
        />
      </q-card-section>

      <q-separator />

      <q-stepper
        v-model="step"
        animated
        flat
        :contracted="$q.screen.xs"
        color="primary"
      >
        <q-step
          :name="1"
          title="Личные данные"
          icon="person"
          :done="step > 1"
        >
          <q-form ref="step1Form" class="q-gutter-md" @submit.prevent="goToStep2">
            <q-input
              v-model="form.name"
              label="Имя *"
              outlined
              autofocus
              :disable="saving"
              :rules="nameRules"
            />
            <q-input
              v-model="form.grade"
              label="Оценка (0–100) *"
              type="number"
              outlined
              :disable="saving"
              :rules="gradeRules"
            />

            <q-stepper-navigation class="row justify-end q-gutter-sm q-pa-none q-pt-sm">
              <q-btn flat label="Отмена" v-close-popup :disable="saving" />
              <q-btn color="primary" label="Далее" type="submit" :disable="saving" />
            </q-stepper-navigation>
          </q-form>
        </q-step>

        <q-step
          :name="2"
          title="Учебные данные"
          icon="school"
          :done="step > 2"
        >
          <q-form ref="step2Form" class="q-gutter-md" @submit.prevent="goToStep3">
            <q-select
              v-model="form.group"
              :options="GROUP_OPTIONS"
              label="Группа *"
              emit-value
              map-options
              outlined
              :disable="saving"
              :rules="groupRules"
            />
            <q-input
              v-model="form.enrollmentDate"
              label="Дата поступления *"
              outlined
              :disable="saving"
              :rules="enrollmentDateRules"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                    <q-date v-model="form.enrollmentDate" mask="YYYY-MM-DD">
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Закрыть" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>

            <div>
              <div class="text-caption text-muted q-mb-xs">Статус обучения</div>
              <q-option-group
                v-model="form.status"
                :options="ENROLLMENT_STATUS_OPTIONS"
                color="primary"
                inline
                :disable="saving"
              />
            </div>

            <q-input
              v-if="form.status === 'expelled'"
              v-model="form.expelledReason"
              label="Причина отчисления *"
              outlined
              :disable="saving"
              :rules="expelledReasonRules"
            />

            <q-input
              v-if="form.status === 'leave'"
              v-model="form.leaveEndDate"
              label="Дата окончания академ. отпуска *"
              outlined
              :disable="saving"
              :rules="leaveEndDateRules"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                    <q-date v-model="form.leaveEndDate" mask="YYYY-MM-DD">
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Закрыть" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>

            <q-stepper-navigation class="row justify-end q-gutter-sm q-pa-none q-pt-sm">
              <q-btn flat label="Назад" :disable="saving" @click="step = 1" />
              <q-btn color="primary" label="Далее" type="submit" :disable="saving" />
            </q-stepper-navigation>
          </q-form>
        </q-step>

        <q-step :name="3" title="Подтверждение" icon="check">
          <q-list bordered separator class="rounded-borders">
            <q-item>
              <q-item-section>
                <q-item-label caption>Имя</q-item-label>
                <q-item-label>{{ form.name.trim() }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>
                <q-item-label caption>Оценка</q-item-label>
                <q-item-label>{{ form.grade }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>
                <q-item-label caption>Группа</q-item-label>
                <q-item-label>{{ form.group }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>
                <q-item-label caption>Дата поступления</q-item-label>
                <q-item-label>{{ form.enrollmentDate }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>
                <q-item-label caption>Статус обучения</q-item-label>
                <q-item-label>{{ getEnrollmentStatusLabel(form.status) }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item v-if="form.status === 'expelled'">
              <q-item-section>
                <q-item-label caption>Причина отчисления</q-item-label>
                <q-item-label class="text-negative">{{ form.expelledReason.trim() }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item v-if="form.status === 'leave'">
              <q-item-section>
                <q-item-label caption>Окончание академ. отпуска</q-item-label>
                <q-item-label class="text-warning-adaptive">{{ form.leaveEndDate }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>

          <q-stepper-navigation class="row justify-end q-gutter-sm q-pa-none q-pt-md">
            <q-btn flat label="Назад" :disable="saving" @click="step = 2" />
            <q-btn
              color="positive"
              label="Сохранить"
              :loading="saving"
              :disable="saving"
              @click="onSubmit"
            />
          </q-stepper-navigation>
        </q-step>
      </q-stepper>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.dialog-card {
  width: 560px;
  max-width: 95vw;
}
</style>

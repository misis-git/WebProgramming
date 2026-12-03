<script setup>
import { reactive, watch } from 'vue'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  student: { type: Object, default: null },
})

const emit = defineEmits(['save'])

const form = reactive({
  name: '',
  group: '',
  grade: '',
})

watch(show, (isOpen) => {
  if (!isOpen) return
  form.name = props.student ? props.student.name : ''
  form.group = props.student ? props.student.group : ''
  form.grade = props.student ? props.student.grade : ''
})

const nameRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа',
]

const groupRules = [
  (val) => (val && val.trim().length >= 2) || 'Укажите группу',
]

const gradeRules = [
  (val) => (val !== '' && val !== null) || 'Введите оценку',
  (val) => (Number(val) >= 0 && Number(val) <= 100) || 'Оценка от 0 до 100',
]

function onSubmit() {
  emit('save', {
    name: form.name.trim(),
    group: form.group.trim(),
    grade: Number(form.grade),
  })
  show.value = false
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card class="dialog-card">
      <q-card-section>
        <div class="text-h6">
          {{ student ? 'Редактирование' : 'Новый студент' }}
        </div>
      </q-card-section>

      <q-form @submit="onSubmit">
        <q-card-section class="q-gutter-md">
          <q-input
            v-model="form.name"
            label="Имя"
            outlined
            autofocus
            :rules="nameRules"
          />
          <q-input
            v-model="form.group"
            label="Группа"
            placeholder="Например, БИВТ-24-1"
            outlined
            :rules="groupRules"
          />
          <q-input
            v-model="form.grade"
            label="Оценка (0–100)"
            type="number"
            outlined
            :rules="gradeRules"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Отмена" v-close-popup />
          <q-btn color="primary" label="Сохранить" type="submit" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.dialog-card {
  min-width: 340px;
}
</style>

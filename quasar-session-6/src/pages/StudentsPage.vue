<script setup>
import { shallowRef, computed } from 'vue'
import { students, isStudentPassed, getStudentStatus } from '../data/students'

const searchQuery = shallowRef('')

const filteredStudents = computed(() => {
  const query = (searchQuery.value ?? '').trim().toLowerCase()
  if (!query) return students
  return students.filter((student) =>
    student.name.toLowerCase().includes(query)
  )
})

const columns = [
  { name: 'id', label: 'ID', field: 'id', align: 'center', sortable: true },
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
  {
    name: 'grade',
    label: 'Оценка',
    field: 'grade',
    align: 'center',
    sortable: true,
  },
  {
    name: 'status',
    label: 'Статус',
    field: (row) => getStudentStatus(row.grade),
    align: 'center',
  },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]
</script>

<template>
  <q-page padding>
    <div class="text-h5 q-mb-md">Студенты</div>

    <q-input
      v-model="searchQuery"
      outlined
      dense
      clearable
      placeholder="Поиск студента по имени..."
      class="q-mb-md search-input"
    >
      <template #prepend>
        <q-icon name="search" />
      </template>
    </q-input>

    <q-table
      title="Список студентов"
      :rows="filteredStudents"
      :columns="columns"
      row-key="id"
      :rows-per-page-options="[0]"
      hide-pagination
      no-data-label="Студенты с таким именем не найдены"
      flat
      bordered
    >
      <template #body-cell-grade="props">
        <q-td :props="props">
          <q-badge
            :color="isStudentPassed(props.row.grade) ? 'positive' : 'negative'"
            :label="props.row.grade"
          />
        </q-td>
      </template>

      <template #body-cell-status="props">
        <q-td :props="props">
          <q-chip
            dense
            square
            :color="isStudentPassed(props.row.grade) ? 'positive' : 'negative'"
            text-color="white"
          >
            {{ getStudentStatus(props.row.grade) }}
          </q-chip>
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            dense
            color="primary"
            icon-right="chevron_right"
            label="Подробнее"
            :to="{ name: 'student', params: { id: props.row.id } }"
          />
        </q-td>
      </template>
    </q-table>
  </q-page>
</template>

<style scoped>
.search-input {
  max-width: 400px;
}
</style>

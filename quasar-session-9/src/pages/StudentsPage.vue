<script setup>
import { ref, shallowRef } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students'
import {
  PASS_GRADE,
  getStudentStatus,
  getEnrollmentStatusLabel,
  getEnrollmentStatusColor,
} from '../constants'
import StudentDialog from '../components/StudentDialog.vue'

const $q = useQuasar()

const store = useStudentsStore()
const { students, average, loading, saving, busy, loaded } = storeToRefs(store)

/* ---------- таблица ---------- */
const columns = [
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
  { name: 'group', label: 'Группа', field: 'group', align: 'left', sortable: true },
  { name: 'grade', label: 'Оценка', field: 'grade', align: 'center', sortable: true },
  {
    name: 'status',
    label: 'Статус',
    field: (row) => getStudentStatus(row.grade),
    align: 'center',
  },
  {
    name: 'enrollmentStatus',
    label: 'Статус обучения',
    field: 'status',
    align: 'center',
    sortable: true,
  },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

const filter = shallowRef('')
const selected = ref([])
const pagination = ref({
  sortBy: 'name',
  descending: false,
  page: 1,
  rowsPerPage: 5,
})

/* ---------- окно добавления и редактирования ---------- */
const dialogOpen = shallowRef(false)
const editing = shallowRef(null)

function openAdd() {
  editing.value = null
  dialogOpen.value = true
}

async function onRefresh() {
  selected.value = []
  const ok = await store.loadStudents()
  if (!ok) {
    $q.notify({
      type: 'negative',
      message: store.error || 'Не удалось обновить список',
    })
  }
}

function openEdit(row) {
  editing.value = row
  dialogOpen.value = true
}

async function onSave(data) {
  const ok = editing.value
    ? await store.updateStudent(editing.value.id, data)
    : await store.addStudent(data)

  if (!ok) {
    $q.notify({
      type: 'negative',
      message: store.error || 'Повторите позже',
    })
    return
  }

  selected.value = []
  dialogOpen.value = false
  $q.notify({
    type: 'positive',
    message: editing.value
      ? 'Данные сохранены'
      : `Студент ${data.name} добавлен`,
  })
}

/* ---------- удаление с подтверждением ---------- */
function confirmDelete(row) {
  confirmIds([row.id], `Удалить студента ${row.name}?`)
}

function confirmDeleteSelected() {
  const ids = selected.value.map((s) => s.id)
  confirmIds(ids, `Удалить выбранных студентов (${ids.length})?`)
}

function confirmIds(ids, message) {
  $q.dialog({
    title: 'Удаление',
    message,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(async () => {
    const ok = await store.removeStudents(ids)
    selected.value = []
    $q.notify({
      type: ok ? 'positive' : 'negative',
      message: ok ? 'Удалено' : store.error || 'Повторите позже',
    })
  })
}
</script>

<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="text-h5">Студенты</div>
      <q-space />
      <q-badge color="primary" class="q-pa-sm">
        Средний балл: {{ average }}
      </q-badge>
    </div>

    <q-table
      title="Список студентов"
      :rows="students"
      :columns="columns"
      row-key="id"
      :filter="filter"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20]"
      selection="multiple"
      v-model:selected="selected"
      :loading="loading"
      :no-data-label="loaded ? 'Студентов нет' : 'Данные не загружены'"
      flat
      bordered
    >
      <template #top-right>
        <q-btn
          flat
          icon="refresh"
          aria-label="Обновить"
          :disable="busy"
          class="q-mr-xs"
          @click="onRefresh"
        />
        <q-btn
          v-if="selected.length"
          color="negative"
          flat
          icon="delete"
          :label="`Удалить (${selected.length})`"
          :disable="busy || !loaded"
          class="q-mr-sm"
          @click="confirmDeleteSelected"
        />
        <q-input
          v-model="filter"
          dense
          outlined
          debounce="300"
          placeholder="Поиск"
          class="q-mr-sm"
        >
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
        <q-btn
          color="primary"
          icon="add"
          label="Добавить"
          :disable="busy || !loaded"
          @click="openAdd"
        />
      </template>

      <template #body-cell-grade="props">
        <q-td :props="props">
          <q-badge
            :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'"
            :label="props.row.grade"
          />
        </q-td>
      </template>

      <template #body-cell-enrollmentStatus="props">
        <q-td :props="props">
          <q-badge :color="getEnrollmentStatusColor(props.row.status)">
            {{ getEnrollmentStatusLabel(props.row.status) }}
          </q-badge>
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            dense
            icon="visibility"
            aria-label="Подробнее"
            :to="{ name: 'student', params: { id: props.row.id } }"
          />
          <q-btn
            flat
            round
            dense
            color="primary"
            icon="edit"
            aria-label="Редактировать"
            :disable="busy || !loaded"
            @click="openEdit(props.row)"
          />
          <q-btn
            flat
            round
            dense
            color="negative"
            icon="delete"
            aria-label="Удалить"
            :disable="busy || !loaded"
            @click="confirmDelete(props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <StudentDialog
      v-model="dialogOpen"
      :student="editing"
      :saving="saving"
      @save="onSave"
    />
  </q-page>
</template>

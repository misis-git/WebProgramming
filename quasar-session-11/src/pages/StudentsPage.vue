<script setup>
import { computed, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students'
import {
  PASS_GRADE,
  getStudentStatus,
  getEnrollmentStatusLabel,
  getEnrollmentStatusColor,
  getEnrollmentStatusTextColor,
} from '../constants'
import StudentDialog from '../components/StudentDialog.vue'

const $q = useQuasar()
const router = useRouter()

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

const filteredStudents = computed(() => {
  const q = filter.value.trim().toLowerCase()
  if (!q) return students.value
  return students.value.filter((s) => {
    const statusLabel = getEnrollmentStatusLabel(s.status).toLowerCase()
    return (
      s.name.toLowerCase().includes(q) ||
      (s.group || '').toLowerCase().includes(q) ||
      String(s.grade).includes(q) ||
      statusLabel.includes(q)
    )
  })
})

function openStudent(id) {
  router.push({ name: 'student', params: { id } })
}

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

    <!-- Режим 1: таблица на md и шире -->
    <q-table
      v-if="$q.screen.gt.sm"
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
        <div class="row items-center q-gutter-xs">
          <q-btn
            flat
            icon="refresh"
            aria-label="Обновить"
            :disable="busy"
            @click="onRefresh"
          />
          <q-btn
            v-if="selected.length"
            color="negative"
            flat
            icon="delete"
            :label="`Удалить (${selected.length})`"
            :disable="busy || !loaded"
            @click="confirmDeleteSelected"
          />
          <q-input
            v-model="filter"
            dense
            outlined
            debounce="300"
            placeholder="Поиск"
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
        </div>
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
          <q-badge
            :color="getEnrollmentStatusColor(props.row.status)"
            :text-color="getEnrollmentStatusTextColor(props.row.status)"
          >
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

    <!-- Режимы 2 и 3: компактный список (xs) и карточки (sm) -->
    <template v-else>
      <div class="row items-center q-col-gutter-sm q-mb-md">
        <div class="col-12 col-sm-auto col-grow">
          <q-input
            v-model="filter"
            dense
            outlined
            debounce="300"
            placeholder="Поиск"
          >
            <template #append>
              <q-icon name="search" />
            </template>
          </q-input>
        </div>
        <div class="col-auto">
          <q-btn
            flat
            round
            dense
            icon="refresh"
            aria-label="Обновить"
            :disable="busy"
            @click="onRefresh"
          />
        </div>
        <div class="col-auto">
          <q-btn
            color="primary"
            icon="add"
            :label="$q.screen.gt.xs ? 'Добавить' : ''"
            aria-label="Добавить"
            :disable="busy || !loaded"
            @click="openAdd"
          />
        </div>
      </div>

      <div v-if="loading" class="row justify-center q-my-xl">
        <q-spinner color="primary" size="40px" />
      </div>

      <div v-else-if="!filteredStudents.length" class="text-body1 text-muted q-pa-md text-center">
        {{ loaded ? 'Студентов нет' : 'Данные не загружены' }}
      </div>

      <!-- Режим 3: компактный список на xs -->
      <q-list
        v-else-if="$q.screen.xs"
        bordered
        separator
        class="rounded-borders"
      >
        <q-item
          v-for="s in filteredStudents"
          :key="s.id"
          clickable
          v-ripple
          @click="openStudent(s.id)"
        >
          <q-item-section>
            <q-item-label class="text-weight-medium">{{ s.name }}</q-item-label>
            <q-item-label caption>
              {{ s.group || 'Без группы' }} · {{ getEnrollmentStatusLabel(s.status) }}
            </q-item-label>
          </q-item-section>

          <q-item-section side>
            <div class="row items-center no-wrap q-gutter-xs">
              <q-badge
                :color="s.grade >= PASS_GRADE ? 'positive' : 'negative'"
                :label="s.grade"
              />
              <q-btn
                flat
                round
                dense
                size="sm"
                color="primary"
                icon="edit"
                aria-label="Редактировать"
                :disable="busy || !loaded"
                @click.stop="openEdit(s)"
              />
              <q-btn
                flat
                round
                dense
                size="sm"
                color="negative"
                icon="delete"
                aria-label="Удалить"
                :disable="busy || !loaded"
                @click.stop="confirmDelete(s)"
              />
            </div>
          </q-item-section>
        </q-item>
      </q-list>

      <!-- Режим 2: сетка карточек на sm -->
      <div v-else class="row q-col-gutter-md">
        <div
          v-for="s in filteredStudents"
          :key="s.id"
          class="col-12 col-sm-6"
        >
          <q-card flat bordered>
            <q-card-section class="cursor-pointer" @click="openStudent(s.id)">
              <div class="row items-start justify-between q-gutter-xs">
                <div>
                  <div class="text-subtitle1 text-weight-medium">{{ s.name }}</div>
                  <div class="text-caption text-muted">
                    {{ s.group || 'Без группы' }}
                  </div>
                </div>
                <q-badge
                  :color="s.grade >= PASS_GRADE ? 'positive' : 'negative'"
                  :label="s.grade"
                />
              </div>

              <div class="q-mt-sm">
                <q-badge
                  :color="getEnrollmentStatusColor(s.status)"
                  :text-color="getEnrollmentStatusTextColor(s.status)"
                >
                  {{ getEnrollmentStatusLabel(s.status) }}
                </q-badge>
              </div>
            </q-card-section>

            <q-separator />

            <q-card-actions align="right">
              <q-btn
                flat
                dense
                icon="visibility"
                label="Подробнее"
                :to="{ name: 'student', params: { id: s.id } }"
              />
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="edit"
                aria-label="Редактировать"
                :disable="busy || !loaded"
                @click="openEdit(s)"
              />
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                aria-label="Удалить"
                :disable="busy || !loaded"
                @click="confirmDelete(s)"
              />
            </q-card-actions>
          </q-card>
        </div>
      </div>
    </template>

    <StudentDialog
      v-model="dialogOpen"
      :student="editing"
      :saving="saving"
      @save="onSave"
    />
  </q-page>
</template>

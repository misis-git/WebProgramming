<script setup>
import { ref, shallowRef, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage'
import BookDialog from '../components/BookDialog.vue'

const $q = useQuasar()

const books = useLocalStorage('books-session-5', [
  { id: 1, title: 'Чистый код', genre: 'Программирование', pages: 464, read: true },
  { id: 2, title: 'Мастер и Маргарита', genre: 'Классика', pages: 480, read: true },
  { id: 3, title: 'Дюна', genre: 'Фантастика', pages: 704, read: false },
  { id: 4, title: 'Грокаем алгоритмы', genre: 'Программирование', pages: 288, read: true },
  { id: 5, title: 'Пикник на обочине', genre: 'Фантастика', pages: 256, read: false },
])

const columns = [
  { name: 'title', label: 'Название', field: 'title', align: 'left', sortable: true },
  { name: 'genre', label: 'Жанр', field: 'genre', align: 'left', sortable: true },
  { name: 'pages', label: 'Страниц', field: 'pages', align: 'center', sortable: true },
  { name: 'read', label: 'Прочитана', field: 'read', align: 'center', sortable: true },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

const filter = shallowRef('')
const dialogOpen = shallowRef(false)
const pagination = ref({
  sortBy: 'title',
  descending: false,
  page: 1,
  rowsPerPage: 5,
})

const readCount = computed(() => books.value.filter((b) => b.read).length)

function openAdd() {
  dialogOpen.value = true
}

function onAddBook({ title, genre, pages, read }) {
  const nextId = books.value.reduce((m, b) => Math.max(m, b.id), 0) + 1
  books.value.push({ id: nextId, title, genre, pages, read })
  $q.notify({ type: 'positive', message: `Книга «${title}» добавлена` })
}

function onToggleRead(row) {
  $q.notify({
    type: row.read ? 'positive' : 'info',
    message: row.read
      ? `«${row.title}» отмечена как прочитанная`
      : `С «${row.title}» снята отметка о прочтении`,
    timeout: 1800,
  })
}

function confirmDelete(row) {
  $q.dialog({
    title: 'Удаление книги',
    message: `Удалить книгу «${row.title}»?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(() => {
    books.value = books.value.filter((b) => b.id !== row.id)
    $q.notify({ type: 'info', message: `Книга «${row.title}» удалена` })
  })
}
</script>

<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="text-h5">Каталог книг</div>
      <q-space />
      <q-badge color="primary" class="q-pa-sm">
        Прочитано: {{ readCount }} из {{ books.length }}
      </q-badge>
    </div>

    <q-table
      title="Книги"
      :rows="books"
      :columns="columns"
      row-key="id"
      :filter="filter"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20]"
      no-data-label="Книг нет"
      flat
      bordered
    >
      <template #top-right>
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
        <q-btn color="primary" icon="add" label="Добавить" @click="openAdd" />
      </template>

      <template #body-cell-read="props">
        <q-td :props="props">
          <q-checkbox
            v-model="props.row.read"
            dense
            aria-label="Прочитана"
            @update:model-value="onToggleRead(props.row)"
          />
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            dense
            color="negative"
            icon="delete"
            aria-label="Удалить"
            @click="confirmDelete(props.row)"
          >
            <q-tooltip>Удалить</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <BookDialog v-model="dialogOpen" @save="onAddBook" />
  </q-page>
</template>

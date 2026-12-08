<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import MovieCard from './MovieCard.vue'

defineProps({
  movies: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  busy: {
    type: Boolean,
    default: false,
  },
  filter: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['open', 'edit', 'delete', 'toggleWatched'])

const $q = useQuasar()

function filterByTitleOrDirector(rows, terms) {
  const query = String(terms || '').trim().toLowerCase()
  if (!query) return rows
  return rows.filter(
    (row) =>
      row.title?.toLowerCase().includes(query) ||
      row.director?.toLowerCase().includes(query)
  )
}

const pagination = ref({
  sortBy: 'year',
  descending: true,
  page: 1,
  rowsPerPage: 5,
})

const columns = [
  {
    name: 'title',
    label: 'Название',
    field: 'title',
    align: 'left',
    sortable: true,
  },
  {
    name: 'director',
    label: 'Режиссёр',
    field: 'director',
    align: 'left',
    sortable: true,
  },
  {
    name: 'genre',
    label: 'Жанр',
    field: 'genre',
    align: 'left',
    sortable: true,
  },
  {
    name: 'year',
    label: 'Год',
    field: 'year',
    align: 'center',
    sortable: true,
  },
  {
    name: 'duration',
    label: 'Длит., мин',
    field: 'duration',
    align: 'center',
    sortable: true,
  },
  {
    name: 'watched',
    label: 'Статус',
    field: 'watched',
    align: 'center',
    sortable: true,
  },
  {
    name: 'rating',
    label: 'Оценка',
    field: 'rating',
    align: 'center',
    sortable: true,
    sort: (a, b) => (a ?? -1) - (b ?? -1),
  },
  {
    name: 'actions',
    label: 'Действия',
    field: 'id',
    align: 'right',
    sortable: false,
  },
]
</script>

<template>
  <q-table
    v-model:pagination="pagination"
    :rows="movies"
    :columns="columns"
    row-key="id"
    :loading="loading"
    :filter="filter"
    :filter-method="filterByTitleOrDirector"
    :grid="$q.screen.lt.md"
    wrap-cells
    :rows-per-page-options="[5, 10, 20]"
    rows-per-page-label="Записей на странице:"
    no-data-label="Фильмы не найдены"
    no-results-label="По вашему запросу ничего не найдено"
    loading-label="Загрузка каталога..."
    flat
    bordered
  >
    <template #body-cell-title="props">
      <q-td :props="props">
        <q-btn
          flat
          dense
          no-caps
          color="primary"
          :label="props.row.title"
          class="text-weight-medium"
          @click="emit('open', props.row.id)"
        />
      </q-td>
    </template>

    <template #body-cell-genre="props">
      <q-td :props="props">
        <q-chip dense outline color="primary">{{ props.row.genre }}</q-chip>
      </q-td>
    </template>

    <template #body-cell-watched="props">
      <q-td :props="props">
        <q-badge
          :color="props.row.watched ? 'positive' : 'warning'"
          :text-color="props.row.watched ? 'white' : 'dark'"
          :label="props.row.watched ? 'Просмотрен' : 'К просмотру'"
          class="cursor-pointer"
          @click="!busy && emit('toggleWatched', props.row)"
        >
          <q-tooltip>Нажмите, чтобы изменить статус</q-tooltip>
        </q-badge>
      </q-td>
    </template>

    <template #body-cell-rating="props">
      <q-td :props="props">
        <span v-if="props.row.watched && props.row.rating !== null" class="text-weight-bold">
          <q-icon name="star" color="amber-8" size="16px" />
          {{ props.row.rating }}
        </span>
        <span v-else class="text-grey-6">—</span>
      </q-td>
    </template>

    <template #body-cell-actions="props">
      <q-td :props="props">
        <q-btn
          flat
          dense
          round
          color="primary"
          icon="visibility"
          aria-label="Подробнее"
          @click="emit('open', props.row.id)"
        >
          <q-tooltip>Подробнее</q-tooltip>
        </q-btn>
        <q-btn
          flat
          dense
          round
          color="secondary"
          icon="edit"
          aria-label="Редактировать"
          :disable="busy"
          @click="emit('edit', props.row)"
        >
          <q-tooltip>Редактировать</q-tooltip>
        </q-btn>
        <q-btn
          flat
          dense
          round
          color="negative"
          icon="delete"
          aria-label="Удалить"
          :disable="busy"
          @click="emit('delete', props.row)"
        >
          <q-tooltip>Удалить</q-tooltip>
        </q-btn>
      </q-td>
    </template>

    <template #item="props">
      <div class="q-pa-xs col-12 col-sm-6">
        <MovieCard
          :movie="props.row"
          @open="emit('open', $event)"
          @edit="emit('edit', $event)"
          @delete="emit('delete', $event)"
          @toggle-watched="emit('toggleWatched', $event)"
        />
      </div>
    </template>
  </q-table>
</template>

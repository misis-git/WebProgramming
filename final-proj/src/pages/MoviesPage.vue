<script setup>
import { ref, shallowRef, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useMoviesStore } from '@/stores/moviesStore'
import { useConfirmDelete } from '@/composables/useConfirmDelete'
import ErrorBanner from '@/components/ErrorBanner.vue'
import MovieStatsCards from '@/components/MovieStatsCards.vue'
import MovieFilterBar from '@/components/MovieFilterBar.vue'
import MovieTable from '@/components/MovieTable.vue'
import MovieFormDialog from '@/components/MovieFormDialog.vue'

const router = useRouter()
const $q = useQuasar()
const moviesStore = useMoviesStore()
const {
  movies,
  hasLoadedAll,
  loading,
  saving,
  busy,
  error,
  totalCount,
  watchedCount,
  unwatchedCount,
  averageRating,
  genres,
} = storeToRefs(moviesStore)

const { confirmDeleteMovie } = useConfirmDelete()

const search = shallowRef('')
const selectedGenre = shallowRef(null)
const statusFilter = shallowRef('all')

const dialogOpen = shallowRef(false)
const editingMovie = ref(null)

const filteredMovies = computed(() => {
  return movies.value.filter((movie) => {
    if (selectedGenre.value && movie.genre !== selectedGenre.value) {
      return false
    }
    if (statusFilter.value === 'watched' && !movie.watched) {
      return false
    }
    if (statusFilter.value === 'unwatched' && movie.watched) {
      return false
    }
    return true
  })
})

function resetFilters() {
  search.value = ''
  selectedGenre.value = null
  statusFilter.value = 'all'
}

function openCreateDialog() {
  editingMovie.value = null
  dialogOpen.value = true
}

function openEditDialog(movie) {
  editingMovie.value = { ...movie }
  dialogOpen.value = true
}

function openMovieDetail(id) {
  router.push({ name: 'movie-detail', params: { id } })
}

async function handleSaveMovie(payload) {
  try {
    if (editingMovie.value?.id) {
      await moviesStore.updateMovie(editingMovie.value.id, payload)
      $q.notify({
        type: 'positive',
        message: `Фильм «${payload.title}» обновлён`,
      })
    } else {
      await moviesStore.addMovie(payload)
      $q.notify({
        type: 'positive',
        message: `Фильм «${payload.title}» добавлен в каталог`,
      })
    }
    dialogOpen.value = false
  } catch (err) {
    // Диалог не закрывается при ошибке, чтобы пользователь не потерял введённые данные
    $q.notify({
      type: 'negative',
      message: err.message || 'Не удалось сохранить фильм',
    })
  }
}

async function handleToggleWatched(movie) {
  try {
    const updated = await moviesStore.toggleWatched(movie)
    $q.notify({
      type: 'positive',
      message: updated.watched
        ? `«${updated.title}» отмечен как просмотренный`
        : `«${updated.title}» перенесён в список к просмотру`,
    })
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.message || 'Не удалось обновить статус',
    })
  }
}

onMounted(() => {
  if (!moviesStore.hasLoadedAll) {
    moviesStore.fetchMovies()
  }
})
</script>

<template>
  <q-page padding>
    <div class="row items-center justify-between q-mb-md q-gutter-sm">
      <div>
        <h1 class="text-h5 q-my-none">Каталог фильмов</h1>
        <div class="text-caption text-grey-7">
          Управление личной коллекцией, оценками и списком к просмотру
        </div>
      </div>

      <q-btn
        color="primary"
        icon="add"
        label="Добавить фильм"
        unelevated
        no-caps
        :disable="busy || !hasLoadedAll"
        @click="openCreateDialog"
      />
    </div>

    <ErrorBanner
      v-if="error"
      :message="error"
      @retry="moviesStore.fetchMovies()"
    />

    <MovieStatsCards
      v-if="hasLoadedAll"
      :total="totalCount"
      :watched="watchedCount"
      :unwatched="unwatchedCount"
      :average-rating="averageRating"
    />

    <MovieFilterBar
      v-model:search="search"
      v-model:genre="selectedGenre"
      v-model:status="statusFilter"
      :genres="genres"
      @reset="resetFilters"
    />

    <MovieTable
      :movies="filteredMovies"
      :loading="loading"
      :busy="busy"
      :filter="search"
      @open="openMovieDetail"
      @edit="openEditDialog"
      @delete="confirmDeleteMovie"
      @toggle-watched="handleToggleWatched"
    />

    <MovieFormDialog
      v-model="dialogOpen"
      :movie="editingMovie"
      :saving="saving"
      @save="handleSaveMovie"
    />
  </q-page>
</template>

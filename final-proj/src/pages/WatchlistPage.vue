<script setup>
import { ref, shallowRef, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useMoviesStore } from '@/stores/moviesStore'
import { useConfirmDelete } from '@/composables/useConfirmDelete'
import ErrorBanner from '@/components/ErrorBanner.vue'
import MovieCard from '@/components/MovieCard.vue'
import MovieFormDialog from '@/components/MovieFormDialog.vue'

const router = useRouter()
const $q = useQuasar()
const moviesStore = useMoviesStore()
const {
  watchedMovies,
  unwatchedMovies,
  watchedCount,
  unwatchedCount,
  loading,
  saving,
  error,
} = storeToRefs(moviesStore)

const { confirmDeleteMovie } = useConfirmDelete()

const activeTab = shallowRef('unwatched')
const dialogOpen = shallowRef(false)
const editingMovie = ref(null)

function openDetail(id) {
  router.push({ name: 'movie-detail', params: { id } })
}

function openEdit(movie) {
  editingMovie.value = { ...movie }
  dialogOpen.value = true
}

async function handleSave(payload) {
  if (!editingMovie.value?.id) return
  try {
    await moviesStore.updateMovie(editingMovie.value.id, payload)
    $q.notify({
      type: 'positive',
      message: `Фильм «${payload.title}» обновлён`,
    })
    dialogOpen.value = false
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.message || 'Не удалось сохранить изменения',
    })
  }
}

async function handleToggleWatched(movie) {
  try {
    const updated = await moviesStore.toggleWatched(movie)
    $q.notify({
      type: 'positive',
      message: updated.watched
        ? `«${updated.title}» перенесён в просмотренные`
        : `«${updated.title}» перенесён в список «К просмотру»`,
    })
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.message || 'Не удалось изменить статус',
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
    <div class="q-mb-md">
      <h1 class="text-h5 q-my-none">Списки просмотра</h1>
      <div class="text-caption text-grey-7">
        Планируйте ближайшие просмотры и отмечайте уже увиденные фильмы
      </div>
    </div>

    <ErrorBanner
      v-if="error"
      :message="error"
      @retry="moviesStore.fetchMovies()"
    />

    <q-card flat bordered>
      <q-tabs
        v-model="activeTab"
        dense
        align="left"
        active-color="primary"
        indicator-color="primary"
      >
        <q-tab name="unwatched" icon="schedule" no-caps>
          <span class="q-mr-xs">К просмотру</span>
          <q-badge color="warning" text-color="dark" :label="unwatchedCount" />
        </q-tab>
        <q-tab name="watched" icon="check_circle" no-caps>
          <span class="q-mr-xs">Просмотренные</span>
          <q-badge color="positive" :label="watchedCount" />
        </q-tab>
      </q-tabs>

      <q-separator />

      <div v-if="loading" class="row justify-center q-pa-xl">
        <q-spinner color="primary" size="40px" />
      </div>

      <q-tab-panels v-else v-model="activeTab" animated>
        <q-tab-panel name="unwatched">
          <div v-if="unwatchedMovies.length === 0" class="text-center q-pa-lg text-grey-7">
            Список «К просмотру» пуст — все фильмы уже просмотрены.
          </div>
          <div v-else class="row q-col-gutter-md">
            <div
              v-for="movie in unwatchedMovies"
              :key="movie.id"
              class="col-12 col-sm-6 col-md-4"
            >
              <MovieCard
                :movie="movie"
                @open="openDetail"
                @edit="openEdit"
                @delete="confirmDeleteMovie"
                @toggle-watched="handleToggleWatched"
              />
            </div>
          </div>
        </q-tab-panel>

        <q-tab-panel name="watched">
          <div v-if="watchedMovies.length === 0" class="text-center q-pa-lg text-grey-7">
            Пока нет просмотренных фильмов.
          </div>
          <div v-else class="row q-col-gutter-md">
            <div
              v-for="movie in watchedMovies"
              :key="movie.id"
              class="col-12 col-sm-6 col-md-4"
            >
              <MovieCard
                :movie="movie"
                @open="openDetail"
                @edit="openEdit"
                @delete="confirmDeleteMovie"
                @toggle-watched="handleToggleWatched"
              />
            </div>
          </div>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <MovieFormDialog
      v-model="dialogOpen"
      :movie="editingMovie"
      :saving="saving"
      @save="handleSave"
    />
  </q-page>
</template>

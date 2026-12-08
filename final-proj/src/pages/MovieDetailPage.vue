<script setup>
import { shallowRef, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useMoviesStore } from '@/stores/moviesStore'
import { useConfirmDelete } from '@/composables/useConfirmDelete'
import ErrorBanner from '@/components/ErrorBanner.vue'
import MovieFormDialog from '@/components/MovieFormDialog.vue'

const props = defineProps({
  id: {
    type: [String, Number],
    required: true,
  },
})

const router = useRouter()
const $q = useQuasar()
const moviesStore = useMoviesStore()
const { loading, saving, error } = storeToRefs(moviesStore)
const { confirmDeleteMovie } = useConfirmDelete()

const activeTab = shallowRef('info')
const dialogOpen = shallowRef(false)
const notFound = shallowRef(false)

const movie = computed(() => moviesStore.getMovieById(props.id))

async function loadMovie() {
  notFound.value = false
  if (movie.value) return
  try {
    await moviesStore.fetchMovieById(props.id)
  } catch (err) {
    if (err?.response?.status === 404) {
      notFound.value = true
    }
  }
}

watch(() => props.id, loadMovie, { immediate: true })

async function handleSave(payload) {
  if (!movie.value) return
  try {
    await moviesStore.updateMovie(movie.value.id, payload)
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

async function handleToggleWatched() {
  if (!movie.value) return
  try {
    const updated = await moviesStore.toggleWatched(movie.value)
    $q.notify({
      type: 'positive',
      message: updated.watched
        ? 'Фильм отмечен как просмотренный'
        : 'Фильм возвращён в список «К просмотру»',
    })
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.message || 'Не удалось обновить статус',
    })
  }
}

async function handleDelete() {
  if (!movie.value) return
  const deleted = await confirmDeleteMovie(movie.value)
  if (deleted) {
    router.push({ name: 'movies' })
  }
}
</script>

<template>
  <q-page padding>
    <div class="q-mb-md">
      <q-btn
        flat
        dense
        color="primary"
        icon="arrow_back"
        label="Назад к каталогу"
        no-caps
        @click="router.push({ name: 'movies' })"
      />
    </div>

    <ErrorBanner v-if="error && !notFound" :message="error" @retry="loadMovie" />

    <div v-if="loading && !movie" class="row justify-center q-my-xl">
      <q-spinner color="primary" size="48px" />
    </div>

    <q-card v-else-if="notFound" flat bordered class="q-pa-lg text-center">
      <q-icon name="movie_filter" size="56px" color="grey-5" />
      <div class="text-h6 q-mt-sm">Фильм не найден</div>
      <div class="text-body2 text-grey-7 q-mb-md">
        Возможно, запись была удалена или указан неверный идентификатор.
      </div>
      <q-btn
        color="primary"
        label="Перейти в каталог"
        no-caps
        unelevated
        :to="{ name: 'movies' }"
      />
    </q-card>

    <div v-else-if="movie" class="row q-col-gutter-md">
      <div class="col-12 col-md-8">
        <q-card flat bordered>
          <q-card-section>
            <div class="row items-start justify-between q-gutter-sm">
              <div>
                <h1 class="text-h5 q-my-none">{{ movie.title }}</h1>
                <div class="text-subtitle2 text-grey-7 q-mt-xs">
                  {{ movie.director }} · {{ movie.year }} · {{ movie.duration }} мин
                </div>
              </div>

              <q-badge
                :color="movie.watched ? 'positive' : 'warning'"
                :text-color="movie.watched ? 'white' : 'dark'"
                :label="movie.watched ? 'Просмотрен' : 'К просмотру'"
                class="q-pa-sm"
              />
            </div>
          </q-card-section>

          <q-tabs
            v-model="activeTab"
            dense
            align="left"
            active-color="primary"
            indicator-color="primary"
          >
            <q-tab name="info" icon="info" label="О фильме" no-caps />
            <q-tab name="review" icon="star" label="Просмотр и оценка" no-caps />
          </q-tabs>

          <q-separator />

          <q-tab-panels v-model="activeTab" animated>
            <q-tab-panel name="info">
              <div class="text-subtitle2 text-grey-7 q-mb-xs">Описание</div>
              <p class="text-body1 q-mb-md">
                {{ movie.description || 'Описание пока не добавлено.' }}
              </p>

              <q-list bordered separator>
                <q-item>
                  <q-item-section avatar>
                    <q-icon name="category" color="primary" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label caption>Жанр</q-item-label>
                    <q-item-label>{{ movie.genre }}</q-item-label>
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section avatar>
                    <q-icon name="person" color="primary" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label caption>Режиссёр</q-item-label>
                    <q-item-label>{{ movie.director }}</q-item-label>
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section avatar>
                    <q-icon name="schedule" color="primary" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label caption>Продолжительность</q-item-label>
                    <q-item-label>{{ movie.duration }} мин</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-tab-panel>

            <q-tab-panel name="review">
              <div v-if="movie.watched" class="q-gutter-md">
                <div>
                  <div class="text-subtitle2 text-grey-7 q-mb-xs">Ваша оценка</div>
                  <div class="row items-center q-gutter-sm">
                    <q-rating
                      :model-value="movie.rating || 0"
                      max="10"
                      size="24px"
                      color="amber-8"
                      readonly
                    />
                    <span class="text-h6 text-weight-bold">
                      {{ movie.rating }} / 10
                    </span>
                  </div>
                </div>

                <div>
                  <div class="text-subtitle2 text-grey-7 q-mb-xs">Дата просмотра</div>
                  <div class="text-body1">
                    <q-icon name="event" color="primary" class="q-mr-xs" />
                    {{ movie.watchedDate || 'Не указана' }}
                  </div>
                </div>
              </div>

              <q-banner v-else rounded class="bg-amber-1 text-dark">
                <template #avatar>
                  <q-icon name="schedule" color="warning" />
                </template>
                Этот фильм ещё не просмотрен. Отметьте его как просмотренный или
                отредактируйте запись, чтобы поставить оценку и дату просмотра.
              </q-banner>
            </q-tab-panel>
          </q-tab-panels>
        </q-card>
      </div>

      <div class="col-12 col-md-4">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-subtitle1 text-weight-medium q-mb-md">Действия</div>
            <div class="column q-gutter-sm">
              <q-btn
                color="primary"
                icon="edit"
                label="Редактировать"
                unelevated
                no-caps
                @click="dialogOpen = true"
              />
              <q-btn
                :color="movie.watched ? 'grey-7' : 'positive'"
                :icon="movie.watched ? 'visibility_off' : 'check'"
                :label="movie.watched ? 'Вернуть в план' : 'Отметить просмотренным'"
                outline
                no-caps
                :loading="saving"
                @click="handleToggleWatched"
              />
              <q-btn
                color="negative"
                icon="delete"
                label="Удалить фильм"
                outline
                no-caps
                @click="handleDelete"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <MovieFormDialog
      v-model="dialogOpen"
      :movie="movie"
      :saving="saving"
      @save="handleSave"
    />
  </q-page>
</template>

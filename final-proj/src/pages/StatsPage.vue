<script setup>
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useMoviesStore } from '@/stores/moviesStore'
import ErrorBanner from '@/components/ErrorBanner.vue'
import MovieStatsCards from '@/components/MovieStatsCards.vue'

const moviesStore = useMoviesStore()
const {
  hasLoadedAll,
  loading,
  error,
  totalCount,
  watchedCount,
  unwatchedCount,
  averageRating,
  genreStats,
  topRatedMovies,
} = storeToRefs(moviesStore)

onMounted(() => {
  if (!moviesStore.hasLoadedAll) {
    moviesStore.fetchMovies()
  }
})
</script>

<template>
  <q-page padding>
    <div class="q-mb-md">
      <h1 class="text-h5 q-my-none">Статистика коллекции</h1>
      <div class="text-caption text-grey-7">
        Распределение фильмов по жанрам и лучшие оценки
      </div>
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

    <div v-if="loading && totalCount === 0" class="row justify-center q-my-xl">
      <q-spinner color="primary" size="40px" />
    </div>

    <div v-else class="row q-col-gutter-md">
      <div class="col-12 col-md-6">
        <q-card flat bordered class="full-height">
          <q-card-section>
            <div class="text-subtitle1 text-weight-medium q-mb-md">
              Распределение по жанрам
            </div>

            <div v-if="genreStats.length === 0" class="text-grey-7">
              Нет данных для отображения.
            </div>

            <div v-else class="q-gutter-md">
              <div v-for="item in genreStats" :key="item.genre">
                <div class="row justify-between text-body2 q-mb-xs">
                  <span>{{ item.genre }}</span>
                  <span class="text-weight-medium">
                    {{ item.count }} ({{ item.percent }}%)
                  </span>
                </div>
                <q-linear-progress
                  :value="item.share"
                  color="primary"
                  rounded
                  size="10px"
                />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-6">
        <q-card flat bordered class="full-height">
          <q-card-section>
            <div class="text-subtitle1 text-weight-medium q-mb-md">
              Топ просмотренных фильмов
            </div>

            <div v-if="topRatedMovies.length === 0" class="text-grey-7">
              Оценённых фильмов пока нет.
            </div>

            <q-list v-else bordered separator>
              <q-item
                v-for="(movie, index) in topRatedMovies"
                :key="movie.id"
                :to="{ name: 'movie-detail', params: { id: movie.id } }"
                clickable
              >
                <q-item-section avatar>
                  <q-avatar color="primary" text-color="white" size="32px">
                    {{ index + 1 }}
                  </q-avatar>
                </q-item-section>

                <q-item-section>
                  <q-item-label>{{ movie.title }}</q-item-label>
                  <q-item-label caption>
                    {{ movie.director }} · {{ movie.year }} · {{ movie.genre }}
                  </q-item-label>
                </q-item-section>

                <q-item-section side>
                  <q-badge color="amber-8" text-color="white">
                    <q-icon name="star" size="14px" class="q-mr-xs" />
                    {{ movie.rating }}
                  </q-badge>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

import { ref, shallowRef, computed } from 'vue'
import { defineStore } from 'pinia'
import { moviesService } from '@/services/moviesService'
import { formatApiError } from '@/services/api'

export const useMoviesStore = defineStore('movies', () => {
  const movies = ref([])
  const hasLoadedAll = shallowRef(false)
  const loading = shallowRef(false)
  const saving = shallowRef(false)
  const error = shallowRef(null)
  const busy = computed(() => loading.value || saving.value)

  const totalCount = computed(() => movies.value.length)

  const watchedMovies = computed(() =>
    movies.value.filter((movie) => movie.watched)
  )

  const unwatchedMovies = computed(() =>
    movies.value.filter((movie) => !movie.watched)
  )

  const watchedCount = computed(() => watchedMovies.value.length)

  const unwatchedCount = computed(() => unwatchedMovies.value.length)

  const averageRating = computed(() => {
    const rated = movies.value.filter(
      (movie) => movie.watched && typeof movie.rating === 'number'
    )
    if (rated.length === 0) return 0
    const sum = rated.reduce((acc, movie) => acc + movie.rating, 0)
    return Number((sum / rated.length).toFixed(1))
  })

  const genres = computed(() => {
    const unique = new Set(movies.value.map((movie) => movie.genre).filter(Boolean))
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'ru'))
  })

  const genreStats = computed(() => {
    const total = movies.value.length
    if (total === 0) return []
    const counts = new Map()
    for (const movie of movies.value) {
      counts.set(movie.genre, (counts.get(movie.genre) || 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([genre, count]) => ({
        genre,
        count,
        share: count / total,
        percent: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count)
  })

  const topRatedMovies = computed(() =>
    [...watchedMovies.value]
      .filter((movie) => typeof movie.rating === 'number')
      .sort((a, b) => b.rating - a.rating || b.year - a.year)
      .slice(0, 5)
  )

  function getMovieById(id) {
    return movies.value.find((movie) => String(movie.id) === String(id)) || null
  }

  async function fetchMovies() {
    if (loading.value) return
    loading.value = true
    error.value = null
    try {
      movies.value = await moviesService.getMovies()
      hasLoadedAll.value = true
    } catch (err) {
      error.value = formatApiError(err, 'Не удалось загрузить каталог фильмов')
    } finally {
      loading.value = false
    }
  }

  async function fetchMovieById(id) {
    loading.value = true
    error.value = null
    try {
      const movie = await moviesService.getMovieById(id)
      const index = movies.value.findIndex((item) => String(item.id) === String(movie.id))
      if (index !== -1) {
        movies.value[index] = movie
      } else {
        movies.value.push(movie)
      }
      return movie
    } catch (err) {
      if (err?.response?.status !== 404) {
        error.value = formatApiError(err, 'Не удалось загрузить данные фильма')
      }
      throw err
    } finally {
      loading.value = false
    }
  }

  async function addMovie(payload) {
    if (saving.value) return null
    saving.value = true
    try {
      const created = await moviesService.createMovie(payload)
      movies.value.push(created)
      return created
    } catch (err) {
      throw new Error(formatApiError(err, 'Не удалось добавить фильм'))
    } finally {
      saving.value = false
    }
  }

  async function updateMovie(id, payload) {
    if (saving.value) return null
    saving.value = true
    try {
      const updated = await moviesService.updateMovie(id, payload)
      const index = movies.value.findIndex((item) => String(item.id) === String(id))
      if (index !== -1) {
        movies.value[index] = updated
      }
      return updated
    } catch (err) {
      throw new Error(formatApiError(err, 'Не удалось сохранить изменения'))
    } finally {
      saving.value = false
    }
  }

  async function toggleWatched(movie) {
    const nextWatched = !movie.watched
    const today = new Date().toISOString().slice(0, 10)
    const patch = nextWatched
      ? {
          watched: true,
          rating: movie.rating ?? 8,
          watchedDate: movie.watchedDate || today,
        }
      : {
          watched: false,
          rating: null,
          watchedDate: null,
        }
    return updateMovie(movie.id, patch)
  }

  async function deleteMovie(id) {
    if (saving.value) return
    saving.value = true
    try {
      await moviesService.deleteMovie(id)
      movies.value = movies.value.filter((item) => String(item.id) !== String(id))
    } catch (err) {
      throw new Error(formatApiError(err, 'Не удалось удалить фильм'))
    } finally {
      saving.value = false
    }
  }

  return {
    movies,
    hasLoadedAll,
    loading,
    saving,
    busy,
    error,
    totalCount,
    watchedMovies,
    unwatchedMovies,
    watchedCount,
    unwatchedCount,
    averageRating,
    genres,
    genreStats,
    topRatedMovies,
    getMovieById,
    fetchMovies,
    fetchMovieById,
    addMovie,
    updateMovie,
    toggleWatched,
    deleteMovie,
  }
})

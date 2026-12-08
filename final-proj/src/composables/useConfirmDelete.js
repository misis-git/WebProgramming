import { useQuasar } from 'quasar'
import { useMoviesStore } from '@/stores/moviesStore'

export function useConfirmDelete() {
  const $q = useQuasar()
  const moviesStore = useMoviesStore()

  function confirmDeleteMovie(movie) {
    return new Promise((resolve) => {
      let confirmed = false

      $q.dialog({
        title: 'Удаление фильма',
        message: `Вы действительно хотите удалить фильм «${movie.title}» из каталога?`,
        cancel: {
          label: 'Отмена',
          flat: true,
          noCaps: true,
        },
        ok: {
          label: 'Удалить',
          color: 'negative',
          unelevated: true,
          noCaps: true,
        },
        persistent: true,
      })
        .onOk(async () => {
          confirmed = true
          try {
            await moviesStore.deleteMovie(movie.id)
            $q.notify({
              type: 'positive',
              message: `Фильм «${movie.title}» удалён`,
            })
            resolve(true)
          } catch (err) {
            $q.notify({
              type: 'negative',
              message: err.message || 'Ошибка при удалении фильма',
            })
            resolve(false)
          }
        })
        .onDismiss(() => {
          if (!confirmed) {
            resolve(false)
          }
        })
    })
  }

  return { confirmDeleteMovie }
}

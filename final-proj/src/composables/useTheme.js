import { computed } from 'vue'
import { useQuasar } from 'quasar'

const THEME_STORAGE_KEY = 'kinoteka_dark_mode'

export function useTheme() {
  const $q = useQuasar()

  const isDark = computed(() => $q.dark.isActive)

  function initTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY)
      if (saved !== null) {
        $q.dark.set(saved === 'true')
      }
    } catch {
      // Игнорируем ошибку доступа к localStorage
    }
  }

  function toggleTheme() {
    const next = !$q.dark.isActive
    $q.dark.set(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, String(next))
    } catch {
      // Игнорируем ошибку записи в localStorage
    }
  }

  return {
    isDark,
    initTheme,
    toggleTheme,
  }
}

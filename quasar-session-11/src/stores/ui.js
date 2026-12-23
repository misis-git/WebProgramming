import { defineStore } from 'pinia'
import { Dark } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage'

const VALID_MODES = ['light', 'dark', 'auto']

export const useUiStore = defineStore('ui', () => {
  const themeMode = useLocalStorage('theme-mode', 'auto')

  function applyTheme() {
    if (!VALID_MODES.includes(themeMode.value)) {
      themeMode.value = 'auto'
    }
    if (themeMode.value === 'auto') {
      Dark.set('auto')
    } else {
      Dark.set(themeMode.value === 'dark')
    }
  }

  function setThemeMode(mode) {
    if (!VALID_MODES.includes(mode)) return
    themeMode.value = mode
    applyTheme()
  }

  return {
    themeMode,
    applyTheme,
    setThemeMode,
  }
})

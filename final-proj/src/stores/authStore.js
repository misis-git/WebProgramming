import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

const AUTH_STORAGE_KEY = 'kinoteka_auth_user'

const DEMO_USERS = [
  { username: 'admin', password: '123456', displayName: 'Администратор' },
]

function loadSavedUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(loadSavedUser())

  const isAuthenticated = computed(() => Boolean(user.value))
  const userName = computed(() => user.value?.displayName || user.value?.username || '')

  function login(username, password) {
    const normalized = username.trim().toLowerCase()
    const matched = DEMO_USERS.find(
      (account) => account.username === normalized && account.password === password
    )

    if (!matched) {
      return false
    }

    const sessionUser = {
      username: matched.username,
      displayName: matched.displayName,
    }
    user.value = sessionUser
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionUser))
    return true
  }

  function logout() {
    user.value = null
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }

  return {
    user,
    isAuthenticated,
    userName,
    login,
    logout,
  }
})

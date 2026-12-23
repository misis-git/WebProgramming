import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '../composables/useLocalStorage'
import { findUser } from '../api/auth'
import { errorMessage } from '../api/index'

export const useAuthStore = defineStore('auth', () => {
  const user = useLocalStorage('auth-user', null)

  const isAuthenticated = computed(() => user.value !== null)

  async function login(username, password) {
    let found
    try {
      found = await findUser(username.trim(), password)
    } catch (err) {
      const networkError = new Error(errorMessage(err))
      networkError.code = 'NETWORK_ERROR'
      throw networkError
    }

    if (!found) {
      const credentialsError = new Error('Неверный логин или пароль')
      credentialsError.code = 'INVALID_CREDENTIALS'
      throw credentialsError
    }

    user.value = {
      id: found.id,
      username: found.username,
      name: found.name,
    }
  }

  function logout() {
    user.value = null
  }

  return {
    user,
    isAuthenticated,
    login,
    logout,
  }
})

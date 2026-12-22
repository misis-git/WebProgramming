import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '../composables/useLocalStorage'
import { findUser } from '../services/authApi'
import { errorMessage } from '../services/studentsApi'

export const useAuthStore = defineStore('auth', () => {
  const user = useLocalStorage('auth-user', null)

  const isAuthenticated = computed(() => user.value !== null)

  async function login(username, password) {
    let found
    try {
      found = await findUser(username.trim(), password)
    } catch (err) {
      throw new Error(errorMessage(err))
    }

    if (!found) {
      throw new Error('Неверный логин или пароль')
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

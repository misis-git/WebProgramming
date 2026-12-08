import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export function formatApiError(error, fallbackMessage = 'Ошибка при обращении к серверу') {
  if (error?.code === 'ECONNABORTED') {
    return 'Превышено время ожидания ответа от сервера. Проверьте, запущен ли JSON Server.'
  }
  if (!error?.response) {
    return `Не удалось подключиться к серверу API (${api.defaults.baseURL}). Убедитесь, что выполнен npm run api.`
  }
  const status = error.response.status
  if (status === 404) {
    return 'Запрошенная запись не найдена на сервере.'
  }
  return `${fallbackMessage} (код ${status}).`
}

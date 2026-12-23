import axios from 'axios'
import { API_URL } from '../constants'

export const api = axios.create({
  baseURL: API_URL,
  timeout: 5000,
})

export function errorMessage(error) {
  if (error?.response) {
    return `Ошибка сервера: HTTP ${error.response.status}`
  }
  if (error?.code === 'ECONNABORTED') {
    return `Превышено время ожидания ответа сервера (${API_URL}).`
  }
  return `Не удалось связаться с сервером (${API_URL}). Убедитесь, что JSON Server запущен или указан корректный адрес API.`
}

import { api } from './api'

const RESOURCE = '/movies'

export const moviesService = {
  async getMovies() {
    const { data } = await api.get(RESOURCE)
    return data
  },

  async getMovieById(id) {
    const { data } = await api.get(`${RESOURCE}/${id}`)
    return data
  },

  async createMovie(payload) {
    const { data } = await api.post(RESOURCE, payload)
    return data
  },

  async updateMovie(id, payload) {
    const { data } = await api.patch(`${RESOURCE}/${id}`, payload)
    return data
  },

  async deleteMovie(id) {
    await api.delete(`${RESOURCE}/${id}`)
  },
}

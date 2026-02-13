import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

export const awesomeApi = axios.create({
  baseURL: import.meta.env.VITE_AWESOME_API_BASE_URL,
  timeout: 15000,
})

// src/utils/api.js
import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 10000 })

export const fetchDashboard  = () => api.get('/dashboard').then(r => r.data)
export const fetchGroups     = () => api.get('/groups').then(r => r.data)
export const fetchMessages   = (page=0, size=20) => api.get(`/messages?page=${page}&size=${size}`).then(r => r.data)
export const searchMessages  = (q) => api.get(`/messages/search?q=${encodeURIComponent(q)}`).then(r => r.data)
export const fetchTrend      = (days=7) => api.get(`/emotions/trend?days=${days}`).then(r => r.data)
export const analyzeText     = (text, username) => api.post('/analyze', { text, username }).then(r => r.data)
export const checkHealth     = () => api.get('/health').then(r => r.data)

export default api

import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// Attach JWT automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem('nb_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
}

// ── User ──────────────────────────────────────────────────────────────────────
export const userAPI = {
  getProfile:    ()     => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getRecommendations: () => api.get('/users/recommendations')
}

// ── Food ──────────────────────────────────────────────────────────────────────
export const foodAPI = {
  getAll:    ()     => api.get('/food'),
  search:    (q)    => api.get(`/food/search?q=${q}`),
  getById:   (id)   => api.get(`/food/${id}`),
}

// ── Dietary Logs ──────────────────────────────────────────────────────────────
export const logAPI = {
  logMeal:    (data) => api.post('/dietary-logs', data),
  getToday:   ()     => api.get('/dietary-logs/today'),
  getByDate:  (date) => api.get(`/dietary-logs/date/${date}`),
  getWeek:    ()     => api.get('/dietary-logs/week'),
  delete:     (id)   => api.delete(`/dietary-logs/${id}`),
}

// ── Nutrients ─────────────────────────────────────────────────────────────────
export const nutrientAPI = {
  todaySummary: ()     => api.get('/nutrients/summary/today'),
  weekSummary:  ()     => api.get('/nutrients/summary/week'),
  dateSummary:  (date) => api.get(`/nutrients/summary/date/${date}`),
}

// ── Alerts ────────────────────────────────────────────────────────────────────
export const alertAPI = {
  getAlerts: ()   => api.get('/alerts'),
  resolve:   (id) => api.put(`/alerts/${id}/resolve`),
}

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats:           ()     => api.get('/admin/stats'),
  getUsers:           ()     => api.get('/admin/users'),
  deleteUser:         (id)   => api.delete(`/admin/users/${id}`),
  createFood:         (data) => api.post('/admin/food', data),
  updateFood:         (id, data) => api.put(`/admin/food/${id}`, data),
  deleteFood:         (id)   => api.delete(`/admin/food/${id}`),
  getAlerts:          ()     => api.get('/admin/alerts'),
  getRecommendations: ()     => api.get('/admin/recommendations'),
  createRec:          (data) => api.post('/admin/recommendations', data),
  deleteRec:          (id)   => api.delete(`/admin/recommendations/${id}`),
}

export default api

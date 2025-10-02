import axios from 'axios'

const API_BASE_URL = 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
})

export const servicesAPI = {
  getAll: () => api.get('/services'),
  create: (serviceData) => api.post('/services', serviceData),
  update: (id, serviceData) => api.put(`/services/${id}`, serviceData),
  delete: (id) => api.delete(`/services/${id}`),
}

export const bookingsAPI = {
  create: (bookingData) => api.post('/bookings', bookingData),
  getAll: (params = {}) => api.get('/bookings', { params }),
  cancel: (id) => api.delete(`/bookings/${id}`),
}

export const availabilityAPI = {
  check: (checkData) => api.post('/availability/check', checkData),
}

export const adminAPI = {
  login: (credentials) => api.post('/admin/login', credentials),
}

export default api

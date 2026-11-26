import api from './axios'

export const login = (username, password) => {
  const body = new URLSearchParams({ username, password })
  return api.post('/users/login', body, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
}

export const register = (payload) => api.post('/users', payload)
export const getProfile = () => api.get('/users/me')

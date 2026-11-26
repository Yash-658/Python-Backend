import api from './axios'

export const createSubmission = (payload) => api.post('/submissions', payload)
export const listSubmissions = () => api.get('/submissions')
export const getSubmission = (id) => api.get(`/submissions/${id}`)

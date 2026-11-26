import api from './axios'

export const listProblems = () => api.get('/problems')
export const getProblem = (id) => api.get(`/problems/${id}`)
export const createProblem = (payload) => api.post('/problems', payload)
export const updateProblem = (id, payload) => api.patch(`/problems/${id}`, payload)
export const deleteProblem = (id) => api.delete(`/problems/${id}`)
export const addTestCase = (problemId, payload) =>
  api.post(`/problems/${problemId}/test_cases`, payload)

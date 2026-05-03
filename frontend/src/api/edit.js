import http from './http'

export const editImage = (payload) => http.post('/api/edit/image', payload)
export const editFrame = (payload) => http.post('/api/edit/frame', payload)

export const downloadResult = (resultId) =>
  http.get(`/api/edit/results/${resultId}/download`, { responseType: 'blob' })

export const deleteResult = (resultId) =>
  http.delete(`/api/edit/results/${resultId}`)

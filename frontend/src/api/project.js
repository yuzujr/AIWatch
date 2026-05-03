import http from './http'

export const getProjects = () => http.get('/api/projects')
export const getProjectDetail = (id) => http.get(`/api/projects/${id}`)
export const createProject = (payload) => http.post('/api/projects', payload)
export const deleteProject = (id) => http.delete(`/api/projects/${id}`)
export const renameProject = (id, name) => http.patch(`/api/projects/${id}`, { name })
export const uploadImage = (projectId, formData) =>
  http.post(`/api/projects/${projectId}/upload-image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const uploadVideo = (projectId, formData) =>
  http.post(`/api/projects/${projectId}/upload-video`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const getFrames = (projectId) => http.get(`/api/projects/${projectId}/frames`)
export const getResults = (projectId) => http.get(`/api/projects/${projectId}/results`)

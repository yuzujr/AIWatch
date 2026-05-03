import http from './http'

export const getPromptHistory = (projectId) =>
  http.get('/api/prompts/history', { params: { project_id: projectId } })

export const getPromptTemplates = () =>
  http.get('/api/prompts/templates')

export const createPromptTemplate = (payload) =>
  http.post('/api/prompts/templates', payload)

export const deletePromptTemplate = (templateId) =>
  http.delete(`/api/prompts/templates/${templateId}`)

import { defineStore } from 'pinia'
import { createProject, deleteProject, getProjectDetail, getProjects, getFrames, getResults, renameProject } from '../api/project'

export const useProjectStore = defineStore('project', {
  state: () => ({
    projects: [],
    currentProject: null,
    frames: [],
    results: [],
    loading: false
  }),
  actions: {
    async fetchProjects() {
      this.loading = true
      try {
        const res = await getProjects()
        this.projects = res.data
      } finally {
        this.loading = false
      }
    },
    async create(payload) {
      const res = await createProject(payload)
      return res.data
    },
    async remove(projectId) {
      const res = await deleteProject(projectId)
      this.projects = this.projects.filter((item) => item.id !== projectId)
      if (this.currentProject?.id === projectId) {
        this.currentProject = null
        this.frames = []
        this.results = []
      }
      return res.data
    },
    async rename(projectId, name) {
      const res = await renameProject(projectId, name)
      const project = this.projects.find((item) => item.id === projectId)
      if (project) {
        project.name = res.data.name
      }
      if (this.currentProject?.id === projectId) {
        this.currentProject.name = res.data.name
      }
      return res.data
    },
    async fetchProjectDetail(projectId) {
      const res = await getProjectDetail(projectId)
      this.currentProject = res.data
    },
    async fetchFrames(projectId) {
      const res = await getFrames(projectId)
      this.frames = res.data
    },
    async fetchResults(projectId) {
      const res = await getResults(projectId)
      this.results = res.data
    }
  }
})

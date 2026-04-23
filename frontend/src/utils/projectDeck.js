function normalizeQuery(value) {
  return String(value || '').trim().toLowerCase()
}

export function buildProjectDeckModel(projects = [], options = {}) {
  const query = normalizeQuery(options.query)
  const filter = options.filter || 'all'

  const filteredProjects = projects.filter((project) => {
    const matchesFilter = filter === 'all' || project.type === filter
    const matchesQuery = !query || project.name.toLowerCase().includes(query)
    return matchesFilter && matchesQuery
  })

  const items = filteredProjects.map((project) => ({
    kind: 'project',
    id: `project-${project.id}`,
    project
  }))

  if (!query && filter === 'all' && filteredProjects.length > 0 && filteredProjects.length < 3) {
    items.push({
      kind: 'create',
      id: 'create-project-card'
    })
  }

  return {
    latestProject: projects[0] || null,
    imageCount: projects.filter((project) => project.type === 'image').length,
    videoCount: projects.filter((project) => project.type === 'video').length,
    filteredProjects,
    items
  }
}

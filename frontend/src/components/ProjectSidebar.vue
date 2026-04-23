<template>
  <aside class="project-sidebar">
    <div class="sidebar-brand">
      <div class="brand-mark">AW</div>
      <div>
        <div class="brand-title">AI Watch</div>
        <div class="brand-subtitle">智能编辑工作台</div>
      </div>
    </div>

    <div class="sidebar-actions">
      <router-link to="/projects/new" class="primary-btn sidebar-primary-btn">+ 新建项目</router-link>
      <router-link to="/projects" class="secondary-btn sidebar-secondary-btn">项目总览</router-link>
    </div>

    <div class="sidebar-overview">
      <div class="sidebar-overview-card">
        <span class="sidebar-overview-label">全部</span>
        <strong>{{ store.projects.length }}</strong>
      </div>
      <div class="sidebar-overview-card">
        <span class="sidebar-overview-label">图片</span>
        <strong>{{ imageCount }}</strong>
      </div>
      <div class="sidebar-overview-card">
        <span class="sidebar-overview-label">视频</span>
        <strong>{{ videoCount }}</strong>
      </div>
    </div>

    <div class="sidebar-search">
      <input v-model="keyword" type="search" placeholder="搜索项目" />
    </div>

    <div class="sidebar-filters">
      <button
        v-for="option in filterOptions"
        :key="option.value"
        class="sidebar-filter"
        :class="{ active: filter === option.value }"
        @click="filter = option.value"
      >
        {{ option.label }}
      </button>
    </div>

    <div class="sidebar-section-heading">
      <span>最近项目</span>
      <span class="muted">{{ filteredProjects.length }}</span>
    </div>

    <div class="sidebar-project-list">
      <div v-if="store.loading" class="sidebar-empty">正在加载项目...</div>
      <div v-else-if="!filteredProjects.length" class="sidebar-empty">没有匹配的项目</div>
      <template v-else>
        <router-link
          v-for="project in filteredProjects"
          :key="project.id"
          :to="`/projects/${project.id}/editor`"
          class="sidebar-project-card"
          :class="{ active: currentProjectId === project.id }"
        >
          <div class="sidebar-project-thumb">
            <img v-if="project.cover_url" :src="project.cover_url" :alt="project.name" class="thumb" />
            <div v-else class="sidebar-project-fallback">{{ projectInitial(project.name) }}</div>
          </div>

          <div class="sidebar-project-copy">
            <div class="sidebar-project-header">
              <strong>{{ project.name }}</strong>
              <span class="sidebar-status-dot" :class="project.status"></span>
            </div>
            <div class="sidebar-project-subline">
              <span>{{ project.type === 'video' ? '视频' : '图片' }}</span>
              <span>{{ formatProjectTime(project.created_at) }}</span>
            </div>
            <div class="sidebar-project-status">
              {{ formatProjectStatus(project.status) }}
            </div>
          </div>
        </router-link>
      </template>
    </div>

  </aside>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useProjectStore } from '../stores/project'
import { formatShortDateTime } from '../utils/format'

const route = useRoute()
const store = useProjectStore()
const keyword = ref('')
const filter = ref('all')

const filterOptions = [
  { label: '全部', value: 'all' },
  { label: '图片', value: 'image' },
  { label: '视频', value: 'video' }
]

const currentProjectId = computed(() => {
  const raw = Number(route.params.id)
  return raw > 0 ? raw : null
})

const filteredProjects = computed(() => {
  const query = keyword.value.trim().toLowerCase()

  return store.projects.filter((project) => {
    const matchFilter = filter.value === 'all' || project.type === filter.value
    const matchKeyword = !query || project.name.toLowerCase().includes(query)
    return matchFilter && matchKeyword
  })
})

const imageCount = computed(() => store.projects.filter((item) => item.type === 'image').length)
const videoCount = computed(() => store.projects.filter((item) => item.type === 'video').length)

onMounted(() => {
  if (!store.projects.length) {
    store.fetchProjects()
  }
})

function formatProjectTime(value) {
  return formatShortDateTime(value)
}

function formatProjectStatus(value) {
  if (value === 'processing') return '处理中'
  if (value === 'failed') return '处理失败'
  return '可继续编辑'
}

function projectInitial(name) {
  return (name || 'P').trim().slice(0, 1).toUpperCase()
}
</script>

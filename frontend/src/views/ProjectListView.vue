<template>
  <section class="page-stack">
    <section class="workspace-hero workspace-hero-compact">
      <div>
        <div class="hero-kicker">项目总览</div>
        <h1 class="page-title">AI Watch 工作台</h1>
      </div>
      <div class="hero-actions">
        <router-link to="/projects/new" class="primary-btn">新建项目</router-link>
        <router-link v-if="latestProject" :to="`/projects/${latestProject.id}/editor`" class="secondary-btn">
          打开最近项目
        </router-link>
      </div>
    </section>

    <section class="stat-grid">
      <article class="stat-card">
        <span class="stat-label">全部项目</span>
        <strong>{{ store.projects.length }}</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">图片项目</span>
        <strong>{{ imageCount }}</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">视频项目</span>
        <strong>{{ videoCount }}</strong>
      </article>
    </section>

    <section class="section-panel">
      <div class="section-heading">
        <div>
          <div class="hero-kicker">最近项目</div>
          <h2>最近项目</h2>
        </div>
        <router-link to="/projects/new" class="secondary-btn">新建</router-link>
      </div>

      <div v-if="store.loading" class="empty-state workspace-empty">正在加载项目...</div>
      <div v-else-if="!store.projects.length" class="empty-state workspace-empty">还没有项目，先创建一个。</div>
      <div v-else class="workspace-project-grid">
        <article
          v-for="project in store.projects"
          :key="project.id"
          class="workspace-project-card"
        >
          <div class="workspace-project-cover">
            <img v-if="project.cover_url" :src="project.cover_url" :alt="project.name" class="thumb cover-image" />
            <div v-else class="workspace-project-fallback">{{ projectInitial(project.name) }}</div>
          </div>

          <div class="workspace-project-body">
            <div class="row-between" style="align-items: flex-start;">
              <div>
                <strong class="workspace-project-title">{{ project.name }}</strong>
                <div class="workspace-project-meta">
                  <span class="badge">{{ project.type === 'video' ? '视频' : '图片' }}</span>
                  <span>{{ formatProjectTime(project.created_at) }}</span>
                </div>
              </div>
              <span class="workspace-status-pill" :class="project.status">{{ formatProjectStatus(project.status) }}</span>
            </div>

            <div class="workspace-project-footer workspace-project-actions">
              <span class="muted">{{ project.source_url ? '素材已就绪' : '等待上传素材' }}</span>
              <div class="split-actions">
                <router-link :to="`/projects/${project.id}/editor`" class="secondary-btn">进入</router-link>
                <button class="danger-btn" @click="openDeleteModal(project)">删除</button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section v-if="deleteTarget" class="modal-backdrop" @click.self="closeDeleteModal">
      <article class="modal-card">
        <div class="hero-kicker">删除项目</div>
        <h2 class="modal-title">确认删除“{{ deleteTarget.name }}”吗？</h2>
        <p class="page-lead modal-copy">项目、结果、帧记录和本地素材文件都会被一起删除，这个操作不能撤销。</p>
        <div v-if="deleteError" class="inline-error">{{ deleteError }}</div>
        <div class="split-actions">
          <button class="secondary-btn" :disabled="deleting" @click="closeDeleteModal">取消</button>
          <button class="danger-btn" :disabled="deleting" @click="confirmDelete">
            {{ deleting ? '删除中...' : '确认删除' }}
          </button>
        </div>
      </article>
    </section>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useProjectStore } from '../stores/project'
import { formatShortDateTime } from '../utils/format'

const store = useProjectStore()
const deleteTarget = ref(null)
const deleteError = ref('')
const deleting = ref(false)

const latestProject = computed(() => store.projects[0] || null)
const imageCount = computed(() => store.projects.filter((item) => item.type === 'image').length)
const videoCount = computed(() => store.projects.filter((item) => item.type === 'video').length)

onMounted(() => {
  store.fetchProjects()
})

function projectInitial(name) {
  return (name || 'P').trim().slice(0, 1).toUpperCase()
}

function formatProjectTime(value) {
  return formatShortDateTime(value)
}

function formatProjectStatus(value) {
  if (value === 'processing') return '处理中'
  if (value === 'failed') return '处理失败'
  return '可编辑'
}

function openDeleteModal(project) {
  deleteTarget.value = project
  deleteError.value = ''
}

function closeDeleteModal() {
  deleteTarget.value = null
  deleteError.value = ''
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  deleteError.value = ''
  try {
    await store.remove(deleteTarget.value.id)
    deleteTarget.value = null
    deleteError.value = ''
  } catch (error) {
    deleteError.value = error.message || '删除失败'
  } finally {
    deleting.value = false
  }
}
</script>

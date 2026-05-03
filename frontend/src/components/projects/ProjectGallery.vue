<template>
  <section class="section-panel project-gallery">
    <div class="section-heading project-gallery__heading">
      <div>
        <div class="hero-kicker">Projects</div>
        <h2>项目区</h2>
      </div>
      <div class="project-gallery__controls">
        <label class="project-gallery__search">
          <input :value="keyword" type="search" placeholder="搜索项目" @input="$emit('update:keyword', $event.target.value)" />
        </label>

        <div class="sidebar-filters">
          <button
            v-for="option in filterOptions"
            :key="option.value"
            class="sidebar-filter"
            :class="{ active: filter === option.value }"
            @click="$emit('update:filter', option.value)"
          >
            {{ option.label }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="loading" class="empty-state workspace-empty">正在加载项目...</div>
    <div v-else-if="!projects.length" class="empty-state workspace-empty">还没有项目，先创建一个。</div>
    <div v-else-if="!items.length" class="empty-state workspace-empty">没有匹配的项目。</div>
    <div v-else class="workspace-project-grid project-gallery__grid" :class="{ 'project-gallery__grid--sparse': items.length <= 2 }">
      <template v-for="item in items" :key="item.id">
        <article v-if="item.kind === 'project'" class="workspace-project-card project-gallery__card">
          <div class="workspace-project-cover project-gallery__cover">
            <img
              v-if="item.project.cover_url"
              :src="item.project.cover_url"
              :alt="item.project.name"
              class="thumb cover-image"
            />
            <div v-else class="workspace-project-fallback">{{ projectInitial(item.project.name) }}</div>
          </div>

          <div class="workspace-project-body">
            <div class="row-between project-gallery__card-head">
              <div>
                <strong class="workspace-project-title">{{ item.project.name }}</strong>
                <div class="workspace-project-meta">
                  <span class="badge">{{ item.project.type === 'video' ? '视频' : '图片' }}</span>
                  <span>{{ formatShortDateTime(item.project.created_at) }}</span>
                </div>
              </div>
              <span class="workspace-status-pill" :class="item.project.status">{{ formatProjectStatus(item.project.status) }}</span>
            </div>

            <div class="workspace-project-footer workspace-project-actions">
              <span class="muted">{{ item.project.source_url ? '素材已就绪' : '等待上传素材' }}</span>
              <div class="split-actions">
                <router-link :to="`/projects/${item.project.id}/editor`" class="secondary-btn">进入</router-link>
                <button class="secondary-btn" @click="$emit('rename', item.project)">重命名</button>
                <button class="danger-btn" @click="$emit('delete', item.project)">删除</button>
              </div>
            </div>
          </div>
        </article>

        <router-link v-else to="/projects/new" class="workspace-project-card project-gallery__create-card">
          <div class="project-gallery__create-mark">+</div>
          <strong>新建项目</strong>
        </router-link>
      </template>
    </div>
  </section>
</template>

<script setup>
import { formatShortDateTime } from '../../utils/format.js'

defineProps({
  loading: { type: Boolean, default: false },
  projects: { type: Array, default: () => [] },
  items: { type: Array, default: () => [] },
  keyword: { type: String, default: '' },
  filter: { type: String, default: 'all' },
  filterOptions: { type: Array, default: () => [] }
})

defineEmits(['update:keyword', 'update:filter', 'delete', 'rename'])

function projectInitial(name) {
  return (name || 'P').trim().slice(0, 1).toUpperCase()
}

function formatProjectStatus(value) {
  if (value === 'processing') return '处理中'
  if (value === 'failed') return '处理失败'
  return '可编辑'
}
</script>

<style scoped>
.project-gallery {
  display: grid;
  gap: 18px;
}

.project-gallery__heading,
.project-gallery__controls {
  align-items: flex-start;
}

.project-gallery__controls {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.project-gallery__search input {
  min-width: 240px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.92);
}

.project-gallery__search input:focus {
  outline: none;
  border-color: rgba(76, 141, 255, 0.45);
  box-shadow: 0 0 0 4px rgba(76, 141, 255, 0.12);
}

.project-gallery__grid {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 360px));
  justify-content: start;
}

.project-gallery__grid--sparse {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 420px));
}

.project-gallery__card,
.project-gallery__create-card {
  min-height: 100%;
}

.project-gallery__card .workspace-project-body {
  grid-template-rows: auto 1fr auto;
  align-content: start;
  height: 100%;
}

.project-gallery__cover {
  height: 220px;
}

.project-gallery__card-head {
  align-items: flex-start;
}

.project-gallery__create-card {
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 12px;
  padding: 24px;
}

.project-gallery__create-mark {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: rgba(76, 141, 255, 0.16);
  color: #dbe9ff;
  font-size: 28px;
  font-weight: 600;
}

@media (max-width: 767px) {
  .project-gallery__controls {
    width: 100%;
    justify-content: flex-start;
  }

  .project-gallery__search {
    width: 100%;
  }

  .project-gallery__search input {
    width: 100%;
    min-width: 0;
  }
}
</style>

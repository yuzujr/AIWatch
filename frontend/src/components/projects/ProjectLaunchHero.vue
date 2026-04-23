<template>
  <section class="workspace-hero home-launch-hero">
    <div class="home-launch-hero__lead">
      <div class="hero-kicker">Home</div>
      <h1 class="page-title">开始新的编辑任务，或继续上一次工作</h1>

      <div class="split-actions">
        <router-link :to="{ path: '/projects/new', query: { type: 'image' } }" class="primary-btn">
          新建图片项目
        </router-link>
        <router-link :to="{ path: '/projects/new', query: { type: 'video' } }" class="secondary-btn">
          新建视频项目
        </router-link>
        <router-link v-if="latestProject" :to="`/projects/${latestProject.id}/editor`" class="secondary-btn">
          继续 {{ latestProject.name }}
        </router-link>
        <span v-else class="badge">还没有最近项目，先新建一个</span>
      </div>
    </div>

    <div class="home-launch-hero__context">
      <div class="home-launch-hero__context-card">
        <span class="hero-kicker">最近编辑</span>
        <strong>{{ latestProject?.name || '暂无项目' }}</strong>
        <p class="muted">{{ latestProject ? formatBeijingDateTime(latestProject.created_at) : '创建后会直接进入工作台' }}</p>
      </div>

      <div v-if="totalCount" class="stat-grid home-launch-hero__stats">
        <article class="stat-card">
          <span class="stat-label">全部项目</span>
          <strong>{{ totalCount }}</strong>
        </article>
        <article class="stat-card">
          <span class="stat-label">图片项目</span>
          <strong>{{ imageCount }}</strong>
        </article>
        <article class="stat-card">
          <span class="stat-label">视频项目</span>
          <strong>{{ videoCount }}</strong>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { formatBeijingDateTime } from '../../utils/format.js'

const props = defineProps({
  latestProject: { type: Object, default: null },
  imageCount: { type: Number, default: 0 },
  videoCount: { type: Number, default: 0 }
})

const totalCount = computed(() => props.imageCount + props.videoCount)
</script>

<style scoped>
.home-launch-hero {
  grid-template-columns: minmax(0, 1.2fr) minmax(320px, 0.8fr);
}

.home-launch-hero__lead {
  display: grid;
  align-content: start;
  gap: 18px;
}

.home-launch-hero__context {
  display: grid;
  gap: 16px;
}

.home-launch-hero__context-card {
  display: grid;
  gap: 8px;
  padding: 20px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
}

.home-launch-hero__context-card strong {
  font-size: 22px;
}

.home-launch-hero__context-card p {
  margin: 0;
}

.home-launch-hero__stats {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.home-launch-hero__stats .stat-card strong {
  font-size: 30px;
}

@media (max-width: 1199px) {
  .home-launch-hero,
  .home-launch-hero__stats {
    grid-template-columns: 1fr;
  }
}
</style>

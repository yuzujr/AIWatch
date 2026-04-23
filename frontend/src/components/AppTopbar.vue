<template>
  <header class="app-topbar">
    <router-link to="/projects" class="app-topbar__brand">
      <span class="brand-mark">AW</span>
      <span class="app-topbar__copy">
        <strong class="brand-title">AI Watch</strong>
        <span class="brand-subtitle">智能编辑工作台</span>
      </span>
    </router-link>

    <nav class="app-topbar__nav">
      <router-link to="/projects" class="app-topbar__link" :class="{ active: route.path === '/projects' }">
        首页
      </router-link>
      <router-link to="/projects/new" class="primary-btn">新建项目</router-link>
    </nav>
  </header>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<style scoped>
.app-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 24px 0;
}

.app-topbar__brand,
.app-topbar__nav {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.app-topbar__brand {
  min-width: 0;
}

.app-topbar__copy {
  display: grid;
}

.app-topbar__link {
  padding: 9px 12px;
  border-radius: 999px;
  color: rgba(255, 255, 255, 0.72);
  transition: background 0.2s ease, color 0.2s ease;
}

.app-topbar__link.active,
.app-topbar__link:hover {
  color: white;
  background: rgba(255, 255, 255, 0.05);
}

@media (max-width: 767px) {
  .app-topbar {
    align-items: flex-start;
    padding: 18px 18px 0;
  }

  .app-topbar__nav {
    justify-content: flex-start;
  }
}
</style>

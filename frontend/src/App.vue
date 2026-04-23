<template>
  <div class="app-shell" :class="{ 'app-shell--editor': isEditorRoute }">
    <div class="app-glow app-glow-left"></div>
    <div class="app-glow app-glow-right"></div>
    <main class="app-content" :class="{ 'app-content--editor': isEditorRoute }">
      <AppTopbar v-if="!isEditorRoute" />
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppTopbar from './components/AppTopbar.vue'

const route = useRoute()
const isEditorRoute = computed(() => route.meta.layout === 'editor')
</script>

<style scoped>
.app-shell--editor {
  grid-template-columns: minmax(0, 1fr);
  height: 100dvh;
}

.app-content--editor {
  display: block;
  gap: 0;
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
  padding: 12px 14px;
}
</style>

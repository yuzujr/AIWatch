<template>
  <header class="editor-toolbar">
    <div class="editor-toolbar__meta">
      <router-link to="/projects" class="secondary-btn editor-toolbar__back">返回项目</router-link>
      <div class="editor-toolbar__title-block">
        <div class="editor-toolbar__eyebrow">Node Workspace</div>
        <h1>{{ project?.name || '编辑工作台' }}</h1>
        <div class="editor-toolbar__badges">
          <span class="badge">{{ project?.type === 'video' ? '视频项目' : '图片项目' }}</span>
          <span class="badge">{{ currentNode ? `节点 #${currentNode.id}` : '源素材' }}</span>
          <span v-if="currentFrame" class="badge">帧 #{{ currentFrame.frame_index }}</span>
          <span class="badge">{{ nodeCount }} 节点</span>
        </div>
      </div>
    </div>

    <div class="editor-toolbar__controls">
      <label v-if="project?.type === 'video' && frames.length" class="editor-toolbar__field">
        <span>帧</span>
        <select :value="currentFrame?.id ?? ''" @change="handleFrameChange">
          <option v-for="frame in frames" :key="frame.id" :value="frame.id">
            帧 #{{ frame.frame_index }}
          </option>
        </select>
      </label>

      <div class="editor-toolbar__segmented">
        <button
          class="editor-toolbar__segment"
          :class="{ active: mode === 'node' }"
          @click="$emit('set-mode', 'node')"
        >
          画布
        </button>
        <button
          class="editor-toolbar__segment"
          :class="{ active: mode === 'compare' }"
          :disabled="!canCompare"
          @click="$emit('set-mode', 'compare')"
        >
          对比
        </button>
      </div>

      <div class="editor-toolbar__zoom">
        <button class="secondary-btn editor-toolbar__icon-btn" title="缩小" @click="$emit('zoom-out')">-</button>
        <button class="secondary-btn editor-toolbar__zoom-value" title="重置缩放" @click="$emit('reset-zoom')">
          {{ Math.round(zoom * 100) }}%
        </button>
        <button class="secondary-btn editor-toolbar__icon-btn" title="放大" @click="$emit('zoom-in')">+</button>
      </div>
    </div>
  </header>
</template>

<script setup>
defineProps({
  project: { type: Object, default: null },
  frames: { type: Array, default: () => [] },
  currentFrame: { type: Object, default: null },
  currentNode: { type: Object, default: null },
  nodeCount: { type: Number, default: 0 },
  mode: { type: String, default: 'node' },
  zoom: { type: Number, default: 1 },
  canCompare: { type: Boolean, default: false }
})

const emit = defineEmits(['select-frame', 'set-mode', 'zoom-in', 'zoom-out', 'reset-zoom'])

function handleFrameChange(event) {
  emit('select-frame', Number(event.target.value) || null)
}
</script>

<style scoped>
.editor-toolbar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 16px;
  align-items: center;
  padding: 16px 18px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background:
    radial-gradient(circle at right top, rgba(76, 141, 255, 0.12), transparent 28%),
    rgba(20, 24, 30, 0.94);
  box-shadow: 0 18px 38px rgba(0, 0, 0, 0.28);
}

.editor-toolbar__meta,
.editor-toolbar__controls,
.editor-toolbar__badges,
.editor-toolbar__segmented,
.editor-toolbar__zoom {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.editor-toolbar__title-block {
  min-width: 0;
}

.editor-toolbar__eyebrow {
  color: rgba(124, 181, 255, 0.88);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.editor-toolbar h1 {
  margin: 6px 0 10px;
  font-size: clamp(22px, 2vw, 28px);
  line-height: 1.1;
}

.editor-toolbar__field {
  display: grid;
  gap: 6px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 12px;
}

.editor-toolbar__field select {
  min-width: 108px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  color: inherit;
}

.editor-toolbar__segmented {
  padding: 4px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
}

.editor-toolbar__segment {
  min-width: 68px;
  padding: 10px 14px;
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.editor-toolbar__segment.active {
  background: rgba(76, 141, 255, 0.18);
  color: white;
}

.editor-toolbar__icon-btn,
.editor-toolbar__zoom-value {
  min-width: 44px;
  justify-content: center;
}

.editor-toolbar__zoom-value {
  min-width: 76px;
}

@media (max-width: 1199px) {
  .editor-toolbar {
    grid-template-columns: 1fr;
  }

  .editor-toolbar__controls {
    justify-content: space-between;
  }
}

@media (max-width: 767px) {
  .editor-toolbar__controls {
    justify-content: flex-start;
  }
}
</style>

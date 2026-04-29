<template>
  <section class="canvas-stage-panel">
    <header class="canvas-stage-panel__header">
      <strong>画布</strong>
      <div class="canvas-stage-panel__meta">
        <span v-if="naturalSize.width" class="badge">{{ naturalSize.width }} × {{ naturalSize.height }}</span>
        <div v-if="mode === 'node'" class="canvas-stage-panel__tool-switch">
          <button
            class="canvas-stage-panel__tool-btn"
            :class="{ active: selectionTool === 'rect' }"
            @click="emit('update:selection-tool', 'rect')"
          >框选</button>
          <button
            class="canvas-stage-panel__tool-btn"
            :class="{ active: selectionTool === 'brush' }"
            @click="emit('update:selection-tool', 'brush')"
          >涂抹</button>
        </div>
        <button class="secondary-btn" :disabled="mode !== 'node'" @click="clearSelection">清除选区</button>
      </div>
    </header>

    <div v-if="imageUrl" ref="viewportRef" class="canvas-stage-panel__viewport" @wheel="handleWheelZoom">
      <div class="canvas-stage-panel__centering">
        <div
          ref="surfaceRef"
          class="canvas-stage-panel__surface"
          :style="surfaceStyle"
          @mousedown="handlePointerDown"
          @mousemove="handlePointerMove"
          @mouseup="handlePointerUp"
        >
          <template v-if="mode === 'compare' && canCompare">
            <img
              ref="imageRef"
              :src="afterImageUrl || imageUrl"
              class="canvas-stage-panel__image"
              :style="imageStyle"
              draggable="false"
              @dragstart.prevent
              @load="handleImageLoad"
            />
            <div class="canvas-stage-panel__compare-overlay" :style="{ width: `${compareSlider}%` }">
              <img
                :src="beforeImageUrl"
                class="canvas-stage-panel__image canvas-stage-panel__image--before"
                :style="imageStyle"
                draggable="false"
                @dragstart.prevent
              />
            </div>
            <div class="canvas-stage-panel__divider" :style="{ left: `${compareSlider}%` }"></div>
          </template>

          <img
            v-else
            ref="imageRef"
            :src="imageUrl"
            class="canvas-stage-panel__image"
            :style="imageStyle"
            draggable="false"
            @dragstart.prevent
            @load="handleImageLoad"
          />

          <svg
            v-if="mode === 'node' && activeBrushOverlay"
            class="canvas-stage-panel__brush-overlay"
            :viewBox="`0 0 ${renderedSize.width} ${renderedSize.height}`"
          >
            <polyline
              :points="activeBrushOverlay.points"
              fill="none"
              stroke="rgba(76, 141, 255, 0.6)"
              :stroke-width="activeBrushOverlay.strokeWidth"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>

          <div
            v-if="mode === 'node' && activeRect"
            class="canvas-stage-panel__selection"
            :style="{
              left: `${activeRect.x}px`,
              top: `${activeRect.y}px`,
              width: `${activeRect.width}px`,
              height: `${activeRect.height}px`
            }"
          >
            <span class="canvas-stage-panel__selection-label">
              {{ Math.round(activeRect.width) }} × {{ Math.round(activeRect.height) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="canvas-stage-panel__empty">当前没有可显示图像</div>

    <footer class="canvas-stage-panel__footer">
      <div class="canvas-stage-panel__status">
        <span v-if="selection">
          <template v-if="selection.type === 'brush'">涂抹选区 x={{ selection.x }} y={{ selection.y }} w={{ selection.width }} h={{ selection.height }}</template>
          <template v-else>x={{ selection.x }} y={{ selection.y }} w={{ selection.width }} h={{ selection.height }}</template>
        </span>
        <span v-else class="muted">未选区</span>
      </div>
      <input
        v-if="mode === 'compare' && canCompare"
        v-model="compareSlider"
        class="canvas-stage-panel__range"
        type="range"
        min="0"
        max="100"
      />
    </footer>
  </section>
</template>

<script setup>
import { computed, toRef } from 'vue'
import { useCanvasSelection } from '../../composables/useCanvasSelection.js'

const props = defineProps({
  imageUrl: { type: String, default: '' },
  beforeImageUrl: { type: String, default: '' },
  afterImageUrl: { type: String, default: '' },
  selection: { type: Object, default: null },
  selectionTool: { type: String, default: 'rect' },
  zoom: { type: Number, default: 1 },
  mode: { type: String, default: 'node' },
  canCompare: { type: Boolean, default: false }
})

const emit = defineEmits(['update:selection', 'update:selection-tool', 'update:zoom'])

const {
  viewportRef,
  imageRef,
  surfaceRef,
  surfaceStyle,
  imageStyle,
  naturalSize,
  renderedSize,
  activeRect,
  activeBrushOverlay,
  compareSlider,
  clearSelection,
  handleImageLoad,
  handlePointerDown,
  handlePointerMove,
  handlePointerUp,
  handleWheelZoom
} = useCanvasSelection({
  imageUrl: toRef(props, 'imageUrl'),
  selection: toRef(props, 'selection'),
  zoom: toRef(props, 'zoom'),
  mode: toRef(props, 'mode'),
  selectionTool: toRef(props, 'selectionTool'),
  onSelectionChange: (value) => emit('update:selection', value),
  onZoomChange: (value) => emit('update:zoom', value)
})
</script>

<style scoped>
.canvas-stage-panel {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  min-height: 0;
  overflow: hidden;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(19, 22, 28, 0.94);
}

.canvas-stage-panel__header,
.canvas-stage-panel__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px;
}

.canvas-stage-panel__header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.canvas-stage-panel__footer {
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.canvas-stage-panel__meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.canvas-stage-panel__viewport {
  min-height: 0;
  overflow: auto;
  padding: 18px;
  background:
    linear-gradient(45deg, rgba(255, 255, 255, 0.02) 25%, transparent 25%, transparent 75%, rgba(255, 255, 255, 0.02) 75%),
    linear-gradient(45deg, rgba(255, 255, 255, 0.02) 25%, transparent 25%, transparent 75%, rgba(255, 255, 255, 0.02) 75%),
    #161a20;
  background-size: 20px 20px;
  background-position: 0 0, 10px 10px;
}

.canvas-stage-panel__centering {
  display: grid;
  place-items: center;
  min-width: 100%;
  min-height: 100%;
}

.canvas-stage-panel__surface {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.32);
}

.canvas-stage-panel__image {
  display: block;
  user-select: none;
  -webkit-user-drag: none;
}

.canvas-stage-panel__compare-overlay {
  position: absolute;
  inset: 0 auto 0 0;
  overflow: hidden;
}

.canvas-stage-panel__image--before {
  max-width: none;
}

.canvas-stage-panel__divider {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 0 0 1px rgba(12, 16, 22, 0.2);
  transform: translateX(-1px);
}

.canvas-stage-panel__selection {
  position: absolute;
  border: 2px solid #4c8dff;
  background: rgba(76, 141, 255, 0.12);
  box-shadow: 0 0 0 9999px rgba(8, 11, 17, 0.24);
  pointer-events: none;
}

.canvas-stage-panel__brush-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.canvas-stage-panel__tool-switch {
  display: inline-flex;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  padding: 3px;
  background: rgba(255, 255, 255, 0.04);
}

.canvas-stage-panel__tool-btn {
  border: 0;
  background: transparent;
  color: rgba(255, 255, 255, 0.74);
  font-size: 12px;
  padding: 6px 10px;
  border-radius: 999px;
  cursor: pointer;
}

.canvas-stage-panel__tool-btn.active {
  background: rgba(76, 141, 255, 0.22);
  color: #fff;
}

.canvas-stage-panel__selection-label {
  position: absolute;
  top: -32px;
  left: 0;
  padding: 4px 8px;
  border-radius: 999px;
  border: 1px solid rgba(76, 141, 255, 0.36);
  background: rgba(14, 18, 25, 0.9);
  color: #dbe9ff;
  font-size: 12px;
}

.canvas-stage-panel__empty {
  display: grid;
  place-items: center;
  margin: 18px;
  border-radius: 18px;
  border: 1px dashed rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.56);
}

.canvas-stage-panel__status {
  min-width: 0;
  color: rgba(255, 255, 255, 0.68);
  font-size: 13px;
}

.canvas-stage-panel__range {
  width: min(280px, 100%);
  accent-color: #4c8dff;
}

@media (max-width: 767px) {
  .canvas-stage-panel__footer {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>

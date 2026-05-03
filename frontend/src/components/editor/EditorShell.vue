<template>
  <div class="editor-shell-v2" :class="`editor-shell-v2--${layoutMode}`">
    <EditorToolbar
      :project="project"
      :frames="frames"
      :current-frame="currentFrame"
      :mode="mode"
      :zoom="zoom"
      :can-compare="canCompare"
      @select-frame="$emit('select-frame', $event)"
      @set-mode="$emit('update:mode', $event)"
      @zoom-in="$emit('zoom-in')"
      @zoom-out="$emit('zoom-out')"
      @reset-zoom="$emit('reset-zoom')"
    />

    <div class="editor-shell-v2__body">
      <NodeTreePanel
        :tree="tree"
        :current-node-id="currentNode?.id ?? null"
        :current-path-ids="currentPathIds"
        :project-type="project?.type || 'image'"
        :node-count="nodeCount"
        @select-node="$emit('select-node', $event)"
        @select-source="$emit('select-source')"
      />

      <CanvasStage
        :image-url="workingImageUrl"
        :before-image-url="comparePair.beforeUrl"
        :after-image-url="comparePair.afterUrl"
        :selection="selection"
        :selection-tool="selectionTool"
        :zoom="zoom"
        :mode="mode"
        :can-compare="canCompare"
        @update:selection="$emit('update:selection', $event)"
        @update:selection-tool="$emit('update:selection-tool', $event)"
        @update:zoom="$emit('update:zoom', $event)"
      />

      <InspectorPanel
        :current-node="currentNode"
        :parent-node="currentParent"
        :current-children-count="currentChildrenCount"
        :project-id="project?.id ?? null"
        :selection="selection"
        :processing="processing"
        :error="error"
        @submit="$emit('submit', $event)"
        @delete-node="$emit('delete-node', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import EditorToolbar from './EditorToolbar.vue'
import NodeTreePanel from './NodeTreePanel.vue'
import CanvasStage from './CanvasStage.vue'
import InspectorPanel from './InspectorPanel.vue'
import { useEditorLayout } from '../../composables/useEditorLayout.js'

defineProps({
  project: { type: Object, default: null },
  frames: { type: Array, default: () => [] },
  currentFrame: { type: Object, default: null },
  tree: { type: Array, default: () => [] },
  currentNode: { type: Object, default: null },
  currentParent: { type: Object, default: null },
  currentPathIds: { type: Array, default: () => [] },
  currentChildrenCount: { type: Number, default: 0 },
  nodeCount: { type: Number, default: 0 },
  workingImageUrl: { type: String, default: '' },
  comparePair: {
    type: Object,
    default: () => ({ beforeUrl: '', afterUrl: '' })
  },
  selection: { type: Object, default: null },
  selectionTool: { type: String, default: 'rect' },
  zoom: { type: Number, default: 1 },
  mode: { type: String, default: 'node' },
  processing: { type: Boolean, default: false },
  error: { type: String, default: '' },
  canCompare: { type: Boolean, default: false }
})

defineEmits([
  'select-frame',
  'select-node',
  'select-source',
  'update:selection',
  'update:selection-tool',
  'update:mode',
  'update:zoom',
  'zoom-in',
  'zoom-out',
  'reset-zoom',
  'submit',
  'delete-node'
])

const { layoutMode } = useEditorLayout()
</script>

<style scoped>
.editor-shell-v2 {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  gap: 14px;
  height: 100%;
  min-height: 0;
}

.editor-shell-v2__body {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr) 360px;
  gap: 14px;
  min-height: 0;
}

.editor-shell-v2--balanced .editor-shell-v2__body {
  grid-template-columns: 252px minmax(0, 1fr) 324px;
}

.editor-shell-v2--compact .editor-shell-v2__body {
  grid-template-columns: 224px minmax(0, 1fr) 286px;
}

.editor-shell-v2--stacked .editor-shell-v2__body {
  grid-template-columns: 1fr;
  grid-template-rows: minmax(220px, 0.8fr) minmax(340px, 1.2fr) minmax(280px, 1fr);
}
</style>

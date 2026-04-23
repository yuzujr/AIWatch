<template>
  <aside class="node-tree-panel">
    <header class="node-tree-panel__header">
      <div>
        <div class="node-tree-panel__eyebrow">Node Tree</div>
        <h2>节点树</h2>
      </div>
      <div class="node-tree-panel__header-meta">
        <span v-if="currentFrame" class="badge">帧 #{{ currentFrame.frame_index }}</span>
        <span class="badge">{{ nodeCount }}</span>
      </div>
    </header>

    <div ref="scrollRef" class="node-tree-panel__scroll">
      <button
        class="node-tree-panel__source"
        :class="{ 'is-active': currentNodeId === null }"
        data-node-id="source"
        @click="$emit('select-source')"
      >
        <span class="node-tree-panel__source-mark">S</span>
        <div>
          <strong>源素材</strong>
          <div class="muted">{{ projectType === 'video' ? '当前帧入口' : '项目原图' }}</div>
        </div>
      </button>

      <div v-if="flatTree.length" class="node-tree-panel__list">
        <NodeCard
          v-for="node in flatTree"
          :key="node.id"
          :node="node"
          :depth="node.depth"
          :active="node.id === currentNodeId"
          :in-path="currentPathIds.includes(node.id)"
          :data-node-id="node.id"
          @select="$emit('select-node', $event)"
        />
      </div>
      <div v-else class="node-tree-panel__empty">当前层级还没有节点</div>
    </div>
  </aside>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import NodeCard from './NodeCard.vue'

const props = defineProps({
  tree: { type: Array, default: () => [] },
  currentNodeId: { type: Number, default: null },
  currentPathIds: { type: Array, default: () => [] },
  currentFrame: { type: Object, default: null },
  projectType: { type: String, default: 'image' },
  nodeCount: { type: Number, default: 0 }
})

defineEmits(['select-node', 'select-source'])

const scrollRef = ref(null)

const flatTree = computed(() => flattenTree(props.tree))

watch(
  () => props.currentNodeId,
  async (value) => {
    await nextTick()
    const targetId = value === null ? 'source' : String(value)
    const target = scrollRef.value?.querySelector(`[data-node-id="${targetId}"]`)
    target?.scrollIntoView({ block: 'nearest' })
  },
  { immediate: true }
)

function flattenTree(list, bucket = []) {
  for (const node of list) {
    bucket.push(node)
    if (node.children?.length) {
      flattenTree(node.children, bucket)
    }
  }
  return bucket
}
</script>

<style scoped>
.node-tree-panel {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  min-height: 0;
  overflow: hidden;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(19, 22, 28, 0.94);
}

.node-tree-panel__header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  padding: 16px 16px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.node-tree-panel__eyebrow {
  color: rgba(124, 181, 255, 0.84);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.node-tree-panel__header h2 {
  margin: 6px 0 0;
  font-size: 18px;
}

.node-tree-panel__header-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.node-tree-panel__scroll {
  display: grid;
  align-content: start;
  gap: 12px;
  min-height: 0;
  overflow: auto;
  padding: 14px;
}

.node-tree-panel__source {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 12px;
  align-items: center;
  padding: 12px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.node-tree-panel__source.is-active {
  border-color: rgba(76, 141, 255, 0.32);
  background: linear-gradient(135deg, rgba(76, 141, 255, 0.18), rgba(255, 255, 255, 0.04));
}

.node-tree-panel__source-mark {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: rgba(76, 141, 255, 0.18);
  color: #dbe9ff;
  font-weight: 700;
}

.node-tree-panel__list {
  display: grid;
  gap: 6px;
}

.node-tree-panel__empty {
  display: grid;
  place-items: center;
  min-height: 160px;
  padding: 16px;
  border-radius: 16px;
  border: 1px dashed rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.56);
}
</style>

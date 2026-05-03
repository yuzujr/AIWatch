<template>
  <aside class="inspector-panel-v2">
    <header class="inspector-panel-v2__header">
      <h2>{{ currentNode?.display_label || '源素材' }}</h2>
      <div class="inspector-panel-v2__header-actions">
        <button
          v-if="currentNode?.id"
          class="inspector-panel-v2__icon-btn"
          title="下载当前结果"
          @click="handleDownload"
        >↓</button>
        <button
          v-if="currentNode?.id"
          class="inspector-panel-v2__icon-btn inspector-panel-v2__delete-btn"
          title="删除此节点"
          :disabled="currentChildrenCount > 0"
          @click="handleDelete"
        >✕</button>
        <span class="inspector-panel-v2__status" :class="{ active: processing }">
          {{ processing ? '处理中' : '就绪' }}
        </span>
      </div>
    </header>

    <div class="inspector-panel-v2__scroll">
      <section class="inspector-panel-v2__stats">
        <div v-for="item in stats" :key="item.label" class="inspector-panel-v2__stat">
          <span>{{ item.label }}</span>
          <strong :title="item.value">{{ item.value }}</strong>
        </div>
      </section>

      <section v-if="currentNode?.prompt" class="inspector-panel-v2__prompt">
        <div class="inspector-panel-v2__section-label">当前提示词</div>
        <p>{{ currentNode.prompt }}</p>
      </section>

      <BranchComposer
        :current-node="currentNode"
        :project-id="projectId"
        :selection="selection"
        :processing="processing"
        :error="error"
        @submit="$emit('submit', $event)"
      />
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { formatBeijingDateTime } from '../../utils/format.js'
import { downloadResult, deleteResult } from '../../api/edit.js'
import BranchComposer from './BranchComposer.vue'

const props = defineProps({
  currentNode: { type: Object, default: null },
  parentNode: { type: Object, default: null },
  currentChildrenCount: { type: Number, default: 0 },
  projectId: { type: Number, default: null },
  selection: { type: Object, default: null },
  processing: { type: Boolean, default: false },
  error: { type: String, default: '' }
})

const emit = defineEmits(['submit', 'delete-node'])

async function handleDownload() {
  if (!props.currentNode?.id) return
  try {
    const blob = await downloadResult(props.currentNode.id)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = props.currentNode.output_url?.split('/').pop() || 'result.png'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } catch {
    // download failed silently
  }
}

async function handleDelete() {
  if (!props.currentNode?.id) return
  if (props.currentChildrenCount > 0) return
  try {
    const res = await deleteResult(props.currentNode.id)
    emit('delete-node', { id: props.currentNode.id, parent_result_id: res.data?.parent_result_id ?? null })
  } catch {
    // delete failed silently
  }
}

const stats = computed(() => [
  { label: '锚点', value: props.parentNode?.display_label || '源素材' },
  { label: '子节点', value: String(props.currentChildrenCount) },
  { label: '创建时间', value: props.currentNode?.created_at ? formatBeijingDateTime(props.currentNode.created_at) : '--' },
  { label: '当前选区', value: props.selection ? `${props.selection.type === 'brush' ? '涂抹' : '框选'} ${props.selection.width} × ${props.selection.height}` : '未选区' }
])
</script>

<style scoped>
.inspector-panel-v2 {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  min-height: 0;
  overflow: hidden;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(19, 22, 28, 0.94);
}

.inspector-panel-v2__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.inspector-panel-v2__header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.inspector-panel-v2__icon-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.72);
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.18s ease, border-color 0.18s ease;
}

.inspector-panel-v2__icon-btn:hover {
  background: rgba(76, 141, 255, 0.16);
  border-color: rgba(76, 141, 255, 0.32);
  color: #dbe9ff;
}

.inspector-panel-v2__delete-btn:hover:not(:disabled) {
  background: rgba(255, 100, 100, 0.14);
  border-color: rgba(255, 100, 100, 0.3);
  color: #ff9fb0;
}

.inspector-panel-v2__delete-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.inspector-panel-v2__section-label {
  color: rgba(124, 181, 255, 0.84);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.inspector-panel-v2__header h2 {
  margin: 0;
  font-size: 20px;
}

.inspector-panel-v2__status {
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.72);
  font-size: 12px;
}

.inspector-panel-v2__status.active {
  border-color: rgba(76, 141, 255, 0.24);
  background: rgba(76, 141, 255, 0.14);
  color: #dbe9ff;
}

.inspector-panel-v2__scroll {
  display: grid;
  align-content: start;
  gap: 14px;
  min-height: 0;
  overflow: auto;
  padding: 16px;
}

.inspector-panel-v2__stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.inspector-panel-v2__stat,
.inspector-panel-v2__prompt {
  padding: 12px 14px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
}

.inspector-panel-v2__stat span {
  display: block;
  color: rgba(255, 255, 255, 0.58);
  font-size: 12px;
}

.inspector-panel-v2__stat strong {
  display: block;
  margin-top: 8px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 14px;
}

.inspector-panel-v2__prompt p {
  margin: 10px 0 0;
  color: rgba(255, 255, 255, 0.84);
  line-height: 1.6;
}

@media (max-width: 1279px) {
  .inspector-panel-v2__stats {
    grid-template-columns: 1fr;
  }
}
</style>

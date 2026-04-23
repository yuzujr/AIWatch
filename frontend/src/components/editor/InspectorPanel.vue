<template>
  <aside class="inspector-panel-v2">
    <header class="inspector-panel-v2__header">
      <div>
        <div class="inspector-panel-v2__eyebrow">Inspector</div>
        <h2>{{ currentNode ? `节点 #${currentNode.id}` : '源素材' }}</h2>
      </div>
      <span class="inspector-panel-v2__status" :class="{ active: processing }">
        {{ processing ? '处理中' : '就绪' }}
      </span>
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
import BranchComposer from './BranchComposer.vue'

const props = defineProps({
  currentNode: { type: Object, default: null },
  parentNode: { type: Object, default: null },
  currentChildrenCount: { type: Number, default: 0 },
  currentFrame: { type: Object, default: null },
  selection: { type: Object, default: null },
  processing: { type: Boolean, default: false },
  error: { type: String, default: '' }
})

defineEmits(['submit'])

const stats = computed(() => [
  { label: '锚点', value: props.parentNode ? `节点 #${props.parentNode.id}` : '源素材' },
  { label: '子节点', value: String(props.currentChildrenCount) },
  { label: '创建时间', value: props.currentNode?.created_at ? formatBeijingDateTime(props.currentNode.created_at) : '--' },
  { label: '当前选区', value: props.selection ? `${props.selection.width} × ${props.selection.height}` : '未框选' },
  { label: '帧上下文', value: props.currentFrame ? `帧 #${props.currentFrame.frame_index}` : '图片模式' },
  { label: '输出资源', value: props.currentNode?.output_url || '源素材' }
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

.inspector-panel-v2__eyebrow,
.inspector-panel-v2__section-label {
  color: rgba(124, 181, 255, 0.84);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.inspector-panel-v2__header h2 {
  margin: 6px 0 0;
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

<template>
  <button
    class="node-card"
    :class="{ 'is-active': active, 'is-path': inPath && !active }"
    :style="cardStyle"
    :title="node.prompt || node.display_label"
    @click="$emit('select', node.id)"
  >
    <span class="node-card__branch" aria-hidden="true"></span>
    <span class="node-card__dot" aria-hidden="true"></span>
    <div class="node-card__content">
      <div class="node-card__meta">
        <strong>{{ node.display_label }}</strong>
        <span>{{ timestamp }}</span>
      </div>
      <div class="node-card__label">{{ node.prompt || '未命名分支' }}</div>
    </div>
    <span v-if="node.childCount" class="node-card__count">{{ node.childCount }}</span>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { formatShortDateTime } from '../../utils/format.js'

const props = defineProps({
  node: { type: Object, required: true },
  depth: { type: Number, default: 0 },
  active: { type: Boolean, default: false },
  inPath: { type: Boolean, default: false }
})

defineEmits(['select'])

const timestamp = computed(() => formatShortDateTime(props.node.created_at) || '--')
const cardStyle = computed(() => ({
  paddingLeft: `${18 + props.depth * 22}px`,
  '--node-branch-left': `${12 + props.depth * 22}px`
}))
</script>

<style scoped>
.node-card {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid transparent;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s ease;
}

.node-card:hover {
  background: rgba(255, 255, 255, 0.04);
  transform: translateX(1px);
}

.node-card.is-active {
  border-color: rgba(76, 141, 255, 0.32);
  background: linear-gradient(135deg, rgba(76, 141, 255, 0.18), rgba(255, 255, 255, 0.04));
}

.node-card.is-path {
  background: rgba(255, 255, 255, 0.03);
}

.node-card__branch {
  position: absolute;
  left: var(--node-branch-left);
  top: 50%;
  width: 12px;
  height: 1px;
  background: rgba(255, 255, 255, 0.18);
}

.node-card__dot {
  width: 10px;
  height: 10px;
  margin-top: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  border: 2px solid rgba(15, 19, 26, 0.8);
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.03);
}

.node-card.is-active .node-card__dot {
  background: #7cb5ff;
  box-shadow: 0 0 0 4px rgba(76, 141, 255, 0.18);
}

.node-card__content {
  min-width: 0;
}

.node-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: rgba(255, 255, 255, 0.58);
  font-size: 12px;
}

.node-card__label {
  margin-top: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: rgba(255, 255, 255, 0.92);
}

.node-card__count {
  align-self: center;
  min-width: 26px;
  padding: 4px 8px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.68);
  font-size: 12px;
  text-align: center;
}
</style>

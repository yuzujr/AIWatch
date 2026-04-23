<template>
  <section class="branch-composer">
    <div class="branch-composer__header">
      <div class="branch-composer__eyebrow">Branch Composer</div>
      <div class="branch-composer__chips">
        <span class="badge">{{ currentNode ? `基于节点 #${currentNode.id}` : '基于源素材' }}</span>
        <span class="badge" :class="{ 'branch-composer__chip-muted': !selection }">
          {{ selection ? `${selection.width} × ${selection.height}` : '未框选' }}
        </span>
      </div>
    </div>

    <textarea
      v-model="draft"
      class="branch-composer__input"
      rows="7"
      :disabled="processing"
      :placeholder="placeholder"
      @keydown="handleKeydown"
    />

    <div v-if="error" class="branch-composer__error">{{ error }}</div>

    <div class="branch-composer__footer">
      <span class="muted">Ctrl/Cmd + Enter</span>
      <button class="primary-btn" :disabled="processing || !selection || !draft.trim()" @click="submit">
        {{ processing ? '生成中...' : '生成分支' }}
      </button>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  currentNode: { type: Object, default: null },
  selection: { type: Object, default: null },
  processing: { type: Boolean, default: false },
  error: { type: String, default: '' }
})

const emit = defineEmits(['submit'])
const draft = ref('')

const placeholder = computed(() => (
  props.currentNode
    ? '在当前节点上继续生成新的编辑分支'
    : '从源素材开始创建第一条分支'
))

function submit() {
  const value = draft.value.trim()
  if (!value || props.processing || !props.selection) return
  emit('submit', value)
  draft.value = ''
}

function handleKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault()
    submit()
  }
}
</script>

<style scoped>
.branch-composer {
  display: grid;
  gap: 12px;
  padding: 14px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
}

.branch-composer__header,
.branch-composer__footer,
.branch-composer__chips {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.branch-composer__eyebrow {
  color: rgba(124, 181, 255, 0.84);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.branch-composer__input {
  width: 100%;
  padding: 14px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  color: inherit;
  resize: vertical;
  min-height: 140px;
}

.branch-composer__input:focus {
  outline: none;
  border-color: rgba(76, 141, 255, 0.34);
  box-shadow: 0 0 0 4px rgba(76, 141, 255, 0.12);
}

.branch-composer__chip-muted {
  opacity: 0.68;
}

.branch-composer__error {
  color: #ff9fb0;
  font-size: 13px;
}
</style>

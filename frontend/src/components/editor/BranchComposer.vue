<template>
  <section class="branch-composer">
    <div class="branch-composer__header">
      <strong>生成分支</strong>
      <div class="branch-composer__chips">
        <span class="badge" :class="{ 'branch-composer__chip-muted': !selection }">
          {{ selection ? `${selection.type === 'brush' ? '涂抹' : '框选'} ${selection.width} × ${selection.height}` : '未选区' }}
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
      <div class="branch-composer__footer-left">
        <span class="muted">Ctrl/Cmd + Enter</span>
        <button
          class="branch-composer__toggle-btn"
          :class="{ active: panelOpen }"
          @click="panelOpen = !panelOpen"
        >历史 / 模板</button>
      </div>
      <div class="branch-composer__footer-right">
        <button
          v-if="draft.trim()"
          class="branch-composer__save-btn"
          title="保存为模板"
          @click="saveAsTemplate"
        >★</button>
        <button class="primary-btn" :disabled="processing || !selection || !draft.trim()" @click="submit">
          {{ processing ? '生成中...' : '生成分支' }}
        </button>
      </div>
    </div>

    <div v-if="panelOpen" class="branch-composer__panel">
      <div class="branch-composer__tabs">
        <button
          :class="{ active: activeTab === 'history' }"
          @click="activeTab = 'history'"
        >历史 ({{ history.length }})</button>
        <button
          :class="{ active: activeTab === 'templates' }"
          @click="activeTab = 'templates'"
        >模板 ({{ templates.length }})</button>
      </div>

      <div class="branch-composer__list">
        <template v-if="activeTab === 'history'">
          <div v-if="!history.length" class="branch-composer__empty">暂无历史提示词</div>
          <button
            v-for="item in history"
            :key="'h-' + item.id"
            class="branch-composer__list-item"
            @click="applyPrompt(item.prompt)"
          >
            <span class="branch-composer__list-text">{{ item.prompt }}</span>
          </button>
        </template>

        <template v-if="activeTab === 'templates'">
          <div v-if="!templates.length" class="branch-composer__empty">暂无模板，输入提示词后点击 ★ 保存</div>
          <div
            v-for="item in templates"
            :key="'t-' + item.id"
            class="branch-composer__list-item branch-composer__template-item"
          >
            <button class="branch-composer__list-text" @click="applyPrompt(item.content)">
              <strong>{{ item.name }}</strong>
              <span>{{ item.content }}</span>
            </button>
            <button
              class="branch-composer__delete-btn"
              title="删除模板"
              @click.stop="removeTemplate(item.id)"
            >✕</button>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import {
  getPromptHistory,
  getPromptTemplates,
  createPromptTemplate,
  deletePromptTemplate
} from '../../api/prompts.js'

const props = defineProps({
  currentNode: { type: Object, default: null },
  projectId: { type: Number, default: null },
  selection: { type: Object, default: null },
  processing: { type: Boolean, default: false },
  error: { type: String, default: '' }
})

const emit = defineEmits(['submit'])
const draft = ref('')
const panelOpen = ref(false)
const activeTab = ref('history')
const history = ref([])
const templates = ref([])

const placeholder = computed(() =>
  props.currentNode
    ? '在当前节点上继续生成新的编辑分支'
    : '从源素材开始创建第一条分支'
)

watch(panelOpen, (open) => {
  if (open) {
    loadHistory()
    loadTemplates()
  }
})

async function loadHistory() {
  if (!props.projectId) return
  try {
    const res = await getPromptHistory(props.projectId)
    history.value = res.data || []
  } catch {
    // silently ignore
  }
}

async function loadTemplates() {
  try {
    const res = await getPromptTemplates()
    templates.value = res.data || []
  } catch {
    // silently ignore
  }
}

function applyPrompt(text) {
  draft.value = text
}

async function saveAsTemplate() {
  const content = draft.value.trim()
  if (!content) return

  const name = content.length > 20 ? content.slice(0, 20) + '...' : content
  try {
    await createPromptTemplate({ name, content })
    await loadTemplates()
    activeTab.value = 'templates'
  } catch {
    // silently ignore
  }
}

async function removeTemplate(id) {
  try {
    await deletePromptTemplate(id)
    templates.value = templates.value.filter(t => t.id !== id)
  } catch {
    // silently ignore
  }
}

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

.branch-composer__footer-left,
.branch-composer__footer-right {
  display: flex;
  align-items: center;
  gap: 8px;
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

.branch-composer__toggle-btn {
  padding: 4px 10px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: transparent;
  color: rgba(255, 255, 255, 0.58);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.branch-composer__toggle-btn:hover,
.branch-composer__toggle-btn.active {
  background: rgba(76, 141, 255, 0.12);
  border-color: rgba(76, 141, 255, 0.28);
  color: #dbe9ff;
}

.branch-composer__save-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid rgba(255, 200, 50, 0.2);
  background: rgba(255, 200, 50, 0.06);
  color: #ffd566;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;
}

.branch-composer__save-btn:hover {
  background: rgba(255, 200, 50, 0.16);
  border-color: rgba(255, 200, 50, 0.4);
}

.branch-composer__panel {
  display: grid;
  gap: 8px;
  padding-top: 4px;
}

.branch-composer__tabs {
  display: flex;
  gap: 4px;
}

.branch-composer__tabs button {
  flex: 1;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: rgba(255, 255, 255, 0.03);
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.branch-composer__tabs button.active {
  background: rgba(76, 141, 255, 0.12);
  border-color: rgba(76, 141, 255, 0.2);
  color: #dbe9ff;
}

.branch-composer__list {
  display: grid;
  gap: 4px;
  max-height: 200px;
  overflow-y: auto;
}

.branch-composer__empty {
  padding: 16px;
  text-align: center;
  color: rgba(255, 255, 255, 0.36);
  font-size: 13px;
}

.branch-composer__list-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  color: rgba(255, 255, 255, 0.78);
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: all 0.15s ease;
}

.branch-composer__list-item:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.06);
}

.branch-composer__list-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: none;
  border: none;
  color: inherit;
  font-size: inherit;
  text-align: left;
  cursor: pointer;
  padding: 0;
}

.branch-composer__template-item {
  display: flex;
  align-items: center;
}

.branch-composer__template-item .branch-composer__list-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.branch-composer__template-item .branch-composer__list-text strong {
  font-size: 12px;
  color: rgba(255, 200, 50, 0.8);
}

.branch-composer__template-item .branch-composer__list-text span {
  color: rgba(255, 255, 255, 0.58);
  font-size: 12px;
}

.branch-composer__delete-btn {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 1px solid transparent;
  background: transparent;
  color: rgba(255, 255, 255, 0.3);
  font-size: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.15s ease;
}

.branch-composer__delete-btn:hover {
  background: rgba(255, 100, 100, 0.12);
  border-color: rgba(255, 100, 100, 0.2);
  color: #ff9fb0;
}
</style>

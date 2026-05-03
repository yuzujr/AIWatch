<template>
  <section class="page-stack page-stack--wide">
    <ProjectLaunchHero
      :latest-project="deck.latestProject"
      :image-count="deck.imageCount"
      :video-count="deck.videoCount"
    />

    <ProjectGallery
      :loading="store.loading"
      :projects="store.projects"
      :items="deck.items"
      :keyword="keyword"
      :filter="filter"
      :filter-options="filterOptions"
      @update:keyword="keyword = $event"
      @update:filter="filter = $event"
      @delete="openDeleteModal"
      @rename="openRenameModal"
    />

    <section v-if="renameTarget" class="modal-backdrop" @click.self="closeRenameModal">
      <article class="modal-card">
        <div class="hero-kicker">重命名项目</div>
        <h2 class="modal-title">修改项目名称</h2>
        <input
          ref="renameInputRef"
          v-model="renameDraft"
          type="text"
          class="rename-input"
          placeholder="输入新名称"
          maxlength="255"
          @keydown.enter="confirmRename"
          @keydown.escape="closeRenameModal"
        />
        <div v-if="renameError" class="inline-error">{{ renameError }}</div>
        <div class="split-actions">
          <button class="secondary-btn" :disabled="renaming" @click="closeRenameModal">取消</button>
          <button class="primary-btn" :disabled="renaming || !renameDraft.trim()" @click="confirmRename">
            {{ renaming ? '保存中...' : '确认' }}
          </button>
        </div>
      </article>
    </section>

    <section v-if="deleteTarget" class="modal-backdrop" @click.self="closeDeleteModal">
      <article class="modal-card">
        <div class="hero-kicker">删除项目</div>
        <h2 class="modal-title">确认删除"{{ deleteTarget.name }}"吗？</h2>
        <p class="page-lead modal-copy">项目、结果、帧记录和本地素材文件都会被一起删除，这个操作不能撤销。</p>
        <div v-if="deleteError" class="inline-error">{{ deleteError }}</div>
        <div class="split-actions">
          <button class="secondary-btn" :disabled="deleting" @click="closeDeleteModal">取消</button>
          <button class="danger-btn" :disabled="deleting" @click="confirmDelete">
            {{ deleting ? '删除中...' : '确认删除' }}
          </button>
        </div>
      </article>
    </section>
  </section>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import ProjectLaunchHero from '../components/projects/ProjectLaunchHero.vue'
import ProjectGallery from '../components/projects/ProjectGallery.vue'
import { useProjectStore } from '../stores/project.js'
import { buildProjectDeckModel } from '../utils/projectDeck.js'

const store = useProjectStore()
const keyword = ref('')
const filter = ref('all')
const deleteTarget = ref(null)
const deleteError = ref('')
const deleting = ref(false)
const renameTarget = ref(null)
const renameDraft = ref('')
const renameError = ref('')
const renaming = ref(false)
const renameInputRef = ref(null)

const filterOptions = [
  { label: '全部', value: 'all' },
  { label: '图片', value: 'image' },
  { label: '视频', value: 'video' }
]

const deck = computed(() => buildProjectDeckModel(store.projects, {
  query: keyword.value,
  filter: filter.value
}))

onMounted(() => {
  store.fetchProjects()
})

function openDeleteModal(project) {
  deleteTarget.value = project
  deleteError.value = ''
}

function closeDeleteModal() {
  deleteTarget.value = null
  deleteError.value = ''
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  deleteError.value = ''

  try {
    await store.remove(deleteTarget.value.id)
    closeDeleteModal()
  } catch (error) {
    deleteError.value = error.message || '删除失败'
  } finally {
    deleting.value = false
  }
}

function openRenameModal(project) {
  renameTarget.value = project
  renameDraft.value = project.name
  renameError.value = ''
  nextTick(() => {
    renameInputRef.value?.select()
  })
}

function closeRenameModal() {
  renameTarget.value = null
  renameDraft.value = ''
  renameError.value = ''
}

async function confirmRename() {
  if (!renameTarget.value) return
  const name = renameDraft.value.trim()
  if (!name) return

  renaming.value = true
  renameError.value = ''

  try {
    await store.rename(renameTarget.value.id, name)
    closeRenameModal()
  } catch (error) {
    renameError.value = error.message || '重命名失败'
  } finally {
    renaming.value = false
  }
}
</script>

<style scoped>
.page-stack--wide {
  width: min(1480px, 100%);
  max-width: none;
}

.rename-input {
  width: 100%;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.92);
  font-size: 15px;
  margin: 12px 0;
}

.rename-input:focus {
  outline: none;
  border-color: rgba(76, 141, 255, 0.45);
  box-shadow: 0 0 0 4px rgba(76, 141, 255, 0.12);
}
</style>

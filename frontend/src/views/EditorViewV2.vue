<template>
  <section v-if="loading" class="section-panel editor-view-state">正在加载工作台...</section>
  <section v-else-if="loadError" class="section-panel editor-view-state">
    <div class="hero-kicker">加载失败</div>
    <h1 class="page-title">无法打开编辑工作台</h1>
    <p class="page-lead">{{ loadError }}</p>
    <div class="split-actions">
      <button class="primary-btn" @click="initializeEditor">重试</button>
      <router-link to="/projects" class="secondary-btn">返回项目</router-link>
    </div>
  </section>
  <section v-else-if="project" class="editor-view-v2">
    <EditorShell
      :project="project"
      :frames="frames"
      :current-frame="currentFrame"
      :tree="tree"
      :current-node="currentNode"
      :current-parent="currentParent"
      :current-path-ids="currentPathIds"
      :current-children-count="currentChildIds.length"
      :node-count="nodeCount"
      :working-image-url="workingImageUrl"
      :compare-pair="comparePair"
      :selection="selection"
      :selection-tool="selectionTool"
      :zoom="zoom"
      :mode="mode"
      :processing="processing"
      :error="error"
      :can-compare="canCompare"
      @select-frame="selectFrame"
      @select-node="selectNode"
      @select-source="selectSource"
      @update:selection="editorSession.setSelection"
      @update:selection-tool="editorSession.setSelectionTool"
      @update:mode="setMode"
      @update:zoom="editorSession.setZoom"
      @zoom-in="editorSession.zoomIn"
      @zoom-out="editorSession.zoomOut"
      @reset-zoom="editorSession.resetZoom"
      @submit="handleSubmit"
      @delete-node="handleDeleteNode"
    />
  </section>
  <section v-else class="section-panel editor-view-state">当前没有可用项目。</section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import EditorShell from '../components/editor/EditorShell.vue'
import { editFrame, editImage } from '../api/edit.js'
import { useNodeTree } from '../composables/useNodeTree.js'
import { useEditorSessionStore } from '../stores/editorSession.js'
import { useProjectGraphStore } from '../stores/projectGraph.js'
import { useProjectStore } from '../stores/project.js'

const route = useRoute()
const router = useRouter()
const projectStore = useProjectStore()
const projectGraph = useProjectGraphStore()
const editorSession = useEditorSessionStore()

const { project, frames, graph } = storeToRefs(projectGraph)
const { currentNodeId, currentFrameId, selection, selectionTool, zoom, mode, processing, error } = storeToRefs(editorSession)

const loading = ref(true)
const loadError = ref('')
const projectId = computed(() => Number(route.params.id))

const {
  tree,
  currentNode,
  currentParent,
  currentFrame,
  currentPathIds,
  currentChildIds,
  workingImageUrl,
  comparePair,
  nodeCount
} = useNodeTree({
  project,
  frames,
  graph,
  currentFrameId,
  currentNodeId
})

const canCompare = computed(() => Boolean(currentNode.value))

function parseSelectionJson(selectionJson) {
  if (!selectionJson) return null
  try {
    const parsed = JSON.parse(selectionJson)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed
  } catch {
    return null
  }
}

watch(
  currentNode,
  (node) => {
    const parsedSelection = parseSelectionJson(node?.selection_json)
    editorSession.setSelection(parsedSelection)
    if (parsedSelection?.type === 'brush') {
      editorSession.setSelectionTool('brush')
    } else {
      editorSession.setSelectionTool('rect')
    }
  },
  { immediate: true }
)

watch(
  projectId,
  () => {
    initializeEditor()
  },
  { immediate: true }
)

async function initializeEditor() {
  loading.value = true
  loadError.value = ''
  editorSession.resetSession()
  projectGraph.reset()

  try {
    await Promise.all([
      projectStore.fetchProjectDetail(projectId.value),
      projectStore.fetchResults(projectId.value)
    ])

    let nextFrames = []
    if (projectStore.currentProject?.type === 'video') {
      await projectStore.fetchFrames(projectId.value)
      nextFrames = projectStore.frames
      editorSession.setCurrentFrameId(nextFrames[0]?.id ?? null)
    }

    projectGraph.hydrate({
      project: projectStore.currentProject,
      frames: nextFrames,
      results: projectStore.results
    })

    selectInitialNode()
  } catch (fetchError) {
    loadError.value = fetchError.message || '加载项目失败'
    if (loadError.value === '项目不存在') {
      router.replace('/projects')
    }
  } finally {
    loading.value = false
  }
}

function selectInitialNode() {
  const rootIds = projectGraph.getFrameRootIds(editorSession.currentFrameId)
  editorSession.setCurrentNodeId(rootIds[0] ?? null)
  editorSession.resetContext()
}

function selectFrame(frameId) {
  editorSession.setCurrentFrameId(frameId)
  selectInitialNode()
}

function selectNode(nodeId) {
  editorSession.setCurrentNodeId(nodeId)
  editorSession.resetContext()
}

function selectSource() {
  editorSession.setCurrentNodeId(null)
  editorSession.resetContext()
}

function setMode(nextMode) {
  if (nextMode === 'compare' && !canCompare.value) return
  editorSession.setMode(nextMode)
}

async function handleDeleteNode({ parent_result_id }) {
  await projectStore.fetchResults(projectId.value)
  projectGraph.setResults(projectStore.results)
  editorSession.setCurrentNodeId(parent_result_id ?? null)
  editorSession.resetContext()
}

async function handleSubmit(prompt) {
  if (!workingImageUrl.value) {
    editorSession.setError('当前没有可编辑素材')
    return
  }

  if (project.value?.type === 'video' && !currentFrame.value) {
    editorSession.setError('请先选择视频帧')
    return
  }

  if (!selection.value) {
    editorSession.setError('请先选择编辑区域')
    return
  }

  editorSession.setProcessing(true)
  editorSession.setError('')

  try {
    let response

    if (project.value.type === 'video') {
      response = await editFrame({
        project_id: projectId.value,
        frame_id: currentFrame.value.id,
        parent_result_id: currentNode.value?.id ?? null,
        selection: selection.value,
        prompt
      })
    } else {
      response = await editImage({
        project_id: projectId.value,
        parent_result_id: currentNode.value?.id ?? null,
        selection: selection.value,
        prompt
      })
    }

    await projectStore.fetchResults(projectId.value)
    projectGraph.setResults(projectStore.results)
    editorSession.setCurrentNodeId(response.data.id)
    editorSession.clearSelection()
    editorSession.setMode('compare')
  } catch (submitError) {
    editorSession.setError(submitError.message || '生成失败')
  } finally {
    editorSession.setProcessing(false)
  }
}
</script>

<style scoped>
.editor-view-v2 {
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.editor-view-state {
  display: grid;
  gap: 16px;
  align-content: center;
  justify-items: start;
  height: 100%;
}
</style>

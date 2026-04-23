import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const ROOT_PARENT_KEY = 'root'
export const IMAGE_FRAME_KEY = 'image'

export function normalizeFrameKey(frameId) {
  return frameId ?? IMAGE_FRAME_KEY
}

export function buildProjectGraph(results = []) {
  const sorted = [...results].sort((left, right) => left.id - right.id)
  const nodesById = new Map()
  const childrenByParent = new Map()
  const resultIdsByFrame = new Map()
  const displayIndexById = new Map()

  for (const [index, node] of sorted.entries()) {
    nodesById.set(node.id, node)
    displayIndexById.set(node.id, index + 1)

    const parentKey = node.parent_result_id ?? ROOT_PARENT_KEY
    if (!childrenByParent.has(parentKey)) {
      childrenByParent.set(parentKey, [])
    }
    childrenByParent.get(parentKey).push(node.id)

    const frameKey = normalizeFrameKey(node.frame_id)
    if (!resultIdsByFrame.has(frameKey)) {
      resultIdsByFrame.set(frameKey, [])
    }
    resultIdsByFrame.get(frameKey).push(node.id)
  }

  return {
    nodesById,
    childrenByParent,
    resultIdsByFrame,
    displayIndexById,
    rootIds: childrenByParent.get(ROOT_PARENT_KEY) || []
  }
}

export const useProjectGraphStore = defineStore('projectGraph', () => {
  const project = ref(null)
  const frames = ref([])
  const results = ref([])

  const graph = computed(() => buildProjectGraph(results.value))
  const framesById = computed(() => new Map(frames.value.map((frame) => [frame.id, frame])))

  function hydrate(payload = {}) {
    project.value = payload.project ?? null
    frames.value = payload.frames ?? []
    results.value = payload.results ?? []
  }

  function setResults(nextResults = []) {
    results.value = nextResults
  }

  function getNode(nodeId) {
    if (!nodeId) return null
    return graph.value.nodesById.get(nodeId) || null
  }

  function getFrame(frameId) {
    if (!frameId) return null
    return framesById.value.get(frameId) || null
  }

  function getFrameRootIds(frameId = null) {
    return graph.value.rootIds.filter((nodeId) => {
      const node = graph.value.nodesById.get(nodeId)
      return node?.frame_id === frameId
    })
  }

  function reset() {
    project.value = null
    frames.value = []
    results.value = []
  }

  return {
    project,
    frames,
    results,
    graph,
    framesById,
    hydrate,
    setResults,
    getNode,
    getFrame,
    getFrameRootIds,
    reset
  }
})

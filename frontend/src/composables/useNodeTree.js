import { computed, unref } from 'vue'
import { ROOT_PARENT_KEY } from '../stores/projectGraph.js'

function decorateNode(graph, node) {
  if (!node) return null

  const displayIndex = graph.displayIndexById.get(node.id) || null

  return {
    ...node,
    display_index: displayIndex,
    display_label: displayIndex ? `N${displayIndex}` : 'N?'
  }
}

function getChildrenForFrame(graph, parentKey, frameId) {
  return (graph.childrenByParent.get(parentKey) || [])
    .map((nodeId) => graph.nodesById.get(nodeId))
    .filter((node) => node && node.frame_id === frameId)
}

function buildTreeBranch(graph, parentKey, frameId, currentNodeId, currentPathIds, depth = 0) {
  return getChildrenForFrame(graph, parentKey, frameId).map((rawNode) => {
    const node = decorateNode(graph, rawNode)
    const children = buildTreeBranch(graph, node.id, frameId, currentNodeId, currentPathIds, depth + 1)

    return {
      ...node,
      depth,
      isActive: node.id === currentNodeId,
      isInPath: currentPathIds.includes(node.id),
      childCount: children.length,
      children
    }
  })
}

function buildCurrentPathIds(graph, currentNode) {
  const path = []
  let cursor = currentNode

  while (cursor) {
    path.unshift(cursor.id)
    cursor = cursor.parent_result_id ? graph.nodesById.get(cursor.parent_result_id) || null : null
  }

  return path
}

export function buildNodeTreeModel({
  project = null,
  frames = [],
  graph,
  currentFrameId = null,
  currentNodeId = null
}) {
  const currentFrame = currentFrameId ? frames.find((frame) => frame.id === currentFrameId) || null : null
  const sourceImageUrl = project?.type === 'video'
    ? currentFrame?.frame_url || ''
    : project?.source_url || ''

  const rawCurrentNode = currentNodeId ? graph.nodesById.get(currentNodeId) || null : null
  const currentNode = rawCurrentNode && rawCurrentNode.frame_id === currentFrameId
    ? decorateNode(graph, rawCurrentNode)
    : null
  const currentParent = currentNode?.parent_result_id
    ? decorateNode(graph, graph.nodesById.get(currentNode.parent_result_id) || null)
    : null
  const currentPathIds = buildCurrentPathIds(graph, currentNode)
  const tree = buildTreeBranch(
    graph,
    ROOT_PARENT_KEY,
    currentFrameId,
    currentNode?.id || null,
    currentPathIds
  )
  const currentChildren = currentNode
    ? getChildrenForFrame(graph, currentNode.id, currentFrameId)
    : tree

  return {
    currentFrame,
    currentNode,
    currentParent,
    currentPathIds,
    currentChildIds: currentChildren.map((node) => node.id),
    sourceImageUrl,
    workingImageUrl: currentNode?.output_url || sourceImageUrl,
    comparePair: {
      beforeUrl: currentParent?.output_url || sourceImageUrl,
      afterUrl: currentNode?.output_url || sourceImageUrl
    },
    tree,
    nodeCount: tree.length
      ? tree.reduce((count, item) => count + flattenTree(item).length, 0)
      : 0
  }
}

function flattenTree(node) {
  return [node, ...node.children.flatMap(flattenTree)]
}

export function useNodeTree(options) {
  const model = computed(() => buildNodeTreeModel({
    project: unref(options.project),
    frames: unref(options.frames),
    graph: unref(options.graph),
    currentFrameId: unref(options.currentFrameId),
    currentNodeId: unref(options.currentNodeId)
  }))

  return {
    model,
    tree: computed(() => model.value.tree),
    currentNode: computed(() => model.value.currentNode),
    currentParent: computed(() => model.value.currentParent),
    currentFrame: computed(() => model.value.currentFrame),
    currentPathIds: computed(() => model.value.currentPathIds),
    currentChildIds: computed(() => model.value.currentChildIds),
    sourceImageUrl: computed(() => model.value.sourceImageUrl),
    workingImageUrl: computed(() => model.value.workingImageUrl),
    comparePair: computed(() => model.value.comparePair),
    nodeCount: computed(() => model.value.nodeCount)
  }
}

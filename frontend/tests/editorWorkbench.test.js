import test from 'node:test'
import assert from 'node:assert/strict'

import { buildProjectGraph } from '../src/stores/projectGraph.js'
import { buildNodeTreeModel } from '../src/composables/useNodeTree.js'
import { resolveEditorLayout } from '../src/composables/useEditorLayout.js'

const root = {
  id: 10,
  parent_result_id: null,
  output_url: '/root.png',
  prompt: '基础分支',
  frame_id: null,
  created_at: '2026-04-23T08:00:00Z',
}

const childA = {
  id: 11,
  parent_result_id: 10,
  output_url: '/child-a.png',
  prompt: '增强主区域',
  frame_id: null,
  created_at: '2026-04-23T08:05:00Z',
}

const childB = {
  id: 12,
  parent_result_id: 10,
  output_url: '/child-b.png',
  prompt: '替换背景',
  frame_id: null,
  created_at: '2026-04-23T08:09:00Z',
}

const grandChild = {
  id: 13,
  parent_result_id: 11,
  output_url: '/grand-child.png',
  prompt: '细化主体',
  frame_id: null,
  created_at: '2026-04-23T08:12:00Z',
}

const frameRoot = {
  id: 20,
  parent_result_id: null,
  output_url: '/frame-root.png',
  prompt: '帧分支',
  frame_id: 9,
  created_at: '2026-04-23T09:00:00Z',
}

test('buildProjectGraph builds parent-child mappings and frame buckets', () => {
  const graph = buildProjectGraph([childB, frameRoot, grandChild, childA, root])

  assert.equal(graph.nodesById.get(10).prompt, '基础分支')
  assert.deepEqual(graph.rootIds, [10, 20])
  assert.deepEqual(graph.childrenByParent.get(10), [11, 12])
  assert.deepEqual(graph.childrenByParent.get(11), [13])
  assert.deepEqual(graph.resultIdsByFrame.get('image'), [10, 11, 12, 13])
  assert.deepEqual(graph.resultIdsByFrame.get(9), [20])
})

test('buildNodeTreeModel keeps current node locatable and derives compare targets', () => {
  const graph = buildProjectGraph([root, childA, childB, grandChild])
  const model = buildNodeTreeModel({
    project: { type: 'image', source_url: '/source.png' },
    frames: [],
    graph,
    currentFrameId: null,
    currentNodeId: 13,
  })

  assert.equal(model.currentNode.id, 13)
  assert.equal(model.currentParent.id, 11)
  assert.deepEqual(model.currentPathIds, [10, 11, 13])
  assert.deepEqual(model.currentChildIds, [])
  assert.equal(model.workingImageUrl, '/grand-child.png')
  assert.deepEqual(model.comparePair, {
    beforeUrl: '/child-a.png',
    afterUrl: '/grand-child.png',
  })
  assert.deepEqual(
    model.tree.map((item) => ({
      id: item.id,
      children: item.children.map((child) => child.id),
    })),
    [{ id: 10, children: [11, 12] }]
  )
})

test('buildNodeTreeModel filters tree and source image by current frame', () => {
  const graph = buildProjectGraph([root, childA, frameRoot])
  const model = buildNodeTreeModel({
    project: { type: 'video', source_url: '/video.mp4' },
    frames: [{ id: 9, frame_index: 3, frame_url: '/frame-3.png' }],
    graph,
    currentFrameId: 9,
    currentNodeId: 20,
  })

  assert.equal(model.currentFrame.id, 9)
  assert.equal(model.sourceImageUrl, '/frame-3.png')
  assert.equal(model.currentNode.id, 20)
  assert.deepEqual(model.tree.map((item) => item.id), [20])
})

test('resolveEditorLayout locks workbench breakpoints for desktop widths', () => {
  assert.equal(resolveEditorLayout(1440), 'wide')
  assert.equal(resolveEditorLayout(1280), 'balanced')
  assert.equal(resolveEditorLayout(1024), 'compact')
  assert.equal(resolveEditorLayout(900), 'stacked')
})

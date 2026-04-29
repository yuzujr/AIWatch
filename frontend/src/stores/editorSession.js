import { defineStore } from 'pinia'

function clampZoom(value) {
  return Math.min(Math.max(Number(value) || 1, 0.5), 3)
}

export const useEditorSessionStore = defineStore('editorSession', {
  state: () => ({
    currentNodeId: null,
    currentFrameId: null,
    selection: null,
    selectionTool: 'rect',
    zoom: 1,
    mode: 'node',
    processing: false,
    error: ''
  }),
  actions: {
    setCurrentNodeId(nodeId) {
      this.currentNodeId = nodeId ?? null
    },
    setCurrentFrameId(frameId) {
      this.currentFrameId = frameId ?? null
    },
    setSelection(selection) {
      this.selection = selection ?? null
    },
    setSelectionTool(tool) {
      this.selectionTool = tool === 'brush' ? 'brush' : 'rect'
      this.selection = null
    },
    clearSelection() {
      this.selection = null
    },
    setZoom(zoom) {
      this.zoom = clampZoom(zoom)
    },
    zoomIn() {
      this.setZoom(this.zoom + 0.25)
    },
    zoomOut() {
      this.setZoom(this.zoom - 0.25)
    },
    resetZoom() {
      this.zoom = 1
    },
    setMode(mode) {
      this.mode = mode === 'compare' ? 'compare' : 'node'
    },
    setProcessing(flag) {
      this.processing = Boolean(flag)
    },
    setError(message) {
      this.error = message || ''
    },
    resetContext() {
      this.selection = null
      this.selectionTool = 'rect'
      this.mode = 'node'
      this.error = ''
    },
    resetSession() {
      this.currentNodeId = null
      this.currentFrameId = null
      this.selection = null
      this.selectionTool = 'rect'
      this.zoom = 1
      this.mode = 'node'
      this.processing = false
      this.error = ''
    }
  }
})

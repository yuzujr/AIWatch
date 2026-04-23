import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { displayRectToNaturalRect, normalizeRect } from '../utils/coordinate.js'

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function naturalRectToDisplayRect(rect, renderedSize, naturalSize) {
  if (!rect || !renderedSize.width || !renderedSize.height || !naturalSize.width || !naturalSize.height) {
    return null
  }

  const scaleX = renderedSize.width / naturalSize.width
  const scaleY = renderedSize.height / naturalSize.height

  return {
    x: Math.round(rect.x * scaleX),
    y: Math.round(rect.y * scaleY),
    width: Math.round(rect.width * scaleX),
    height: Math.round(rect.height * scaleY)
  }
}

export function useCanvasSelection(options) {
  const viewportRef = ref(null)
  const imageRef = ref(null)
  const surfaceRef = ref(null)
  const naturalSize = ref({ width: 0, height: 0 })
  const renderedSize = ref({ width: 0, height: 0 })
  const draftRect = ref(null)
  const drawing = ref(false)
  const startPoint = ref({ x: 0, y: 0 })
  const compareSlider = ref(50)

  let resizeObserver = null

  const surfaceStyle = computed(() => ({
    width: renderedSize.value.width ? `${renderedSize.value.width}px` : 'auto',
    height: renderedSize.value.height ? `${renderedSize.value.height}px` : 'auto'
  }))

  const selectionRect = computed(() => naturalRectToDisplayRect(
    options.selection.value,
    renderedSize.value,
    naturalSize.value
  ))

  const activeRect = computed(() => draftRect.value || selectionRect.value)

  const imageStyle = computed(() => ({
    width: renderedSize.value.width ? `${renderedSize.value.width}px` : 'auto',
    height: renderedSize.value.height ? `${renderedSize.value.height}px` : 'auto'
  }))

  function syncRenderedSize() {
    const viewport = viewportRef.value?.getBoundingClientRect()
    const { width: naturalWidth, height: naturalHeight } = naturalSize.value
    if (!viewport || !naturalWidth || !naturalHeight) return

    const availableWidth = Math.max(viewport.width - 48, 240)
    const availableHeight = Math.max(viewport.height - 48, 220)
    const fitScale = Math.min(availableWidth / naturalWidth, availableHeight / naturalHeight, 1)
    const baseWidth = Math.max(Math.round(naturalWidth * fitScale), 180)
    const baseHeight = Math.max(Math.round(naturalHeight * fitScale), 180)
    const zoom = options.zoom.value || 1

    renderedSize.value = {
      width: Math.round(baseWidth * zoom),
      height: Math.round(baseHeight * zoom)
    }
  }

  function stopDrawing() {
    drawing.value = false
  }

  function clearSelection() {
    draftRect.value = null
    options.onSelectionChange(null)
  }

  function getSurfacePoint(event) {
    const surfaceRect = surfaceRef.value?.getBoundingClientRect()
    if (!surfaceRect) return null

    return {
      x: clamp(event.clientX - surfaceRect.left, 0, surfaceRect.width),
      y: clamp(event.clientY - surfaceRect.top, 0, surfaceRect.height)
    }
  }

  function isInsideSurface(event) {
    const surfaceRect = surfaceRef.value?.getBoundingClientRect()
    if (!surfaceRect) return false
    return (
      event.clientX >= surfaceRect.left &&
      event.clientX <= surfaceRect.right &&
      event.clientY >= surfaceRect.top &&
      event.clientY <= surfaceRect.bottom
    )
  }

  function handlePointerDown(event) {
    if (options.mode.value !== 'node' || !options.imageUrl.value || !isInsideSurface(event)) return
    const point = getSurfacePoint(event)
    if (!point) return
    drawing.value = true
    startPoint.value = point
    draftRect.value = null
  }

  function handlePointerMove(event) {
    if (!drawing.value) return
    const point = getSurfacePoint(event)
    if (!point) return
    draftRect.value = normalizeRect(startPoint.value.x, startPoint.value.y, point.x, point.y)
  }

  function commitSelection() {
    if (!draftRect.value) {
      stopDrawing()
      return
    }

    const naturalRect = displayRectToNaturalRect(
      draftRect.value,
      renderedSize.value.width,
      renderedSize.value.height,
      naturalSize.value.width,
      naturalSize.value.height
    )

    stopDrawing()

    if (!naturalRect || naturalRect.width < 2 || naturalRect.height < 2) {
      clearSelection()
      return
    }

    draftRect.value = null
    options.onSelectionChange(naturalRect)
  }

  function handlePointerUp() {
    if (!drawing.value) return
    commitSelection()
  }

  function handleImageLoad() {
    naturalSize.value = {
      width: imageRef.value?.naturalWidth || 0,
      height: imageRef.value?.naturalHeight || 0
    }
    syncRenderedSize()
  }

  function handleWheelZoom(event) {
    if (!event.ctrlKey) return
    event.preventDefault()
    const nextZoom = options.zoom.value + (event.deltaY < 0 ? 0.1 : -0.1)
    options.onZoomChange(nextZoom)
  }

  onMounted(() => {
    resizeObserver = new ResizeObserver(() => {
      syncRenderedSize()
    })

    if (viewportRef.value) {
      resizeObserver.observe(viewportRef.value)
    }

    window.addEventListener('mouseup', handlePointerUp)
  })

  onBeforeUnmount(() => {
    resizeObserver?.disconnect()
    window.removeEventListener('mouseup', handlePointerUp)
  })

  watch(
    [options.zoom, options.imageUrl],
    () => {
      compareSlider.value = 50
      syncRenderedSize()
      if (!options.imageUrl.value) {
        draftRect.value = null
      }
    }
  )

  return {
    viewportRef,
    imageRef,
    surfaceRef,
    surfaceStyle,
    imageStyle,
    naturalSize,
    activeRect,
    compareSlider,
    clearSelection,
    handleImageLoad,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleWheelZoom
  }
}

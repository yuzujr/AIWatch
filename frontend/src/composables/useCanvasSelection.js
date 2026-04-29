import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { displayRectToNaturalRect, normalizeRect } from '../utils/coordinate.js'

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

const BRUSH_RADIUS_DISPLAY = 12
const MIN_POINT_DISTANCE = 2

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

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function pointsBounds(points) {
  if (!points.length) return null
  let minX = points[0].x
  let maxX = points[0].x
  let minY = points[0].y
  let maxY = points[0].y

  points.forEach((p) => {
    minX = Math.min(minX, p.x)
    maxX = Math.max(maxX, p.x)
    minY = Math.min(minY, p.y)
    maxY = Math.max(maxY, p.y)
  })

  return {
    x: Math.max(0, Math.round(minX - BRUSH_RADIUS_DISPLAY)),
    y: Math.max(0, Math.round(minY - BRUSH_RADIUS_DISPLAY)),
    width: Math.max(1, Math.round(maxX - minX + BRUSH_RADIUS_DISPLAY * 2)),
    height: Math.max(1, Math.round(maxY - minY + BRUSH_RADIUS_DISPLAY * 2))
  }
}

export function useCanvasSelection(options) {
  const viewportRef = ref(null)
  const imageRef = ref(null)
  const surfaceRef = ref(null)
  const naturalSize = ref({ width: 0, height: 0 })
  const renderedSize = ref({ width: 0, height: 0 })
  const draftRect = ref(null)
  const draftBrushPoints = ref([])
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

  const activeRect = computed(() => {
    if (draftRect.value) return draftRect.value
    if (options.selection.value?.type === 'brush' && selectionRect.value) return selectionRect.value
    return selectionRect.value
  })

  const activeBrushOverlay = computed(() => {
    const brushSelection = options.selection.value?.type === 'brush' ? options.selection.value : null
    const points = draftBrushPoints.value.length ? draftBrushPoints.value : (brushSelection?.points || [])
    if (!points?.length) return null

    const displayPoints = draftBrushPoints.value.length
      ? draftBrushPoints.value
      : points.map((p) => {
          const scaleX = renderedSize.value.width / naturalSize.value.width
          const scaleY = renderedSize.value.height / naturalSize.value.height
          return { x: p.x * scaleX, y: p.y * scaleY }
        })

    if (!displayPoints.length || !renderedSize.value.width || !renderedSize.value.height) return null

    const pointsString = displayPoints.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join(' ')
    return {
      points: pointsString,
      strokeWidth: draftBrushPoints.value.length
        ? BRUSH_RADIUS_DISPLAY * 2
        : Math.max(2, (brushSelection?.brush_radius || 8) * 2 * (renderedSize.value.width / naturalSize.value.width))
    }
  })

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
    draftBrushPoints.value = []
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

    if (options.selectionTool.value === 'brush') {
      draftBrushPoints.value = [point]
    } else {
      draftBrushPoints.value = []
    }
  }

  function handlePointerMove(event) {
    if (!drawing.value) return
    const point = getSurfacePoint(event)
    if (!point) return

    if (options.selectionTool.value === 'brush') {
      const last = draftBrushPoints.value[draftBrushPoints.value.length - 1]
      if (!last || distance(last, point) >= MIN_POINT_DISTANCE) {
        draftBrushPoints.value.push(point)
      }
      draftRect.value = pointsBounds(draftBrushPoints.value)
      return
    }

    draftRect.value = normalizeRect(startPoint.value.x, startPoint.value.y, point.x, point.y)
  }

  function commitSelection() {
    if (options.selectionTool.value === 'brush') {
      if (draftBrushPoints.value.length < 2 || !draftRect.value) {
        stopDrawing()
        draftBrushPoints.value = []
        return
      }

      const scaleX = naturalSize.value.width / renderedSize.value.width
      const scaleY = naturalSize.value.height / renderedSize.value.height
      const naturalPoints = draftBrushPoints.value.map((p) => ({
        x: Math.round(p.x * scaleX),
        y: Math.round(p.y * scaleY)
      }))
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
      draftBrushPoints.value = []
      options.onSelectionChange({
        type: 'brush',
        ...naturalRect,
        points: naturalPoints,
        brush_radius: Math.max(2, Math.round(BRUSH_RADIUS_DISPLAY * ((scaleX + scaleY) / 2)))
      })
      return
    }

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
    options.onSelectionChange({ type: 'rect', ...naturalRect })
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
    [options.zoom, options.imageUrl, options.selectionTool],
    () => {
      compareSlider.value = 50
      syncRenderedSize()
      draftBrushPoints.value = []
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
    renderedSize,
    activeRect,
    activeBrushOverlay,
    compareSlider,
    clearSelection,
    handleImageLoad,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleWheelZoom
  }
}

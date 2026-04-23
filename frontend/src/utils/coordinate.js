export function normalizeRect(startX, startY, endX, endY) {
  const x = Math.min(startX, endX)
  const y = Math.min(startY, endY)
  const width = Math.abs(endX - startX)
  const height = Math.abs(endY - startY)
  return { x, y, width, height }
}

export function displayRectToNaturalRect(rect, displayWidth, displayHeight, naturalWidth, naturalHeight) {
  if (!displayWidth || !displayHeight || !naturalWidth || !naturalHeight) return null
  const scaleX = naturalWidth / displayWidth
  const scaleY = naturalHeight / displayHeight
  return {
    x: Math.round(rect.x * scaleX),
    y: Math.round(rect.y * scaleY),
    width: Math.round(rect.width * scaleX),
    height: Math.round(rect.height * scaleY)
  }
}

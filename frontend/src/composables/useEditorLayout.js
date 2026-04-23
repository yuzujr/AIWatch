import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

export function resolveEditorLayout(width) {
  if (width >= 1400) return 'wide'
  if (width >= 1200) return 'balanced'
  if (width >= 1024) return 'compact'
  return 'stacked'
}

export function useEditorLayout() {
  const viewportWidth = ref(typeof window === 'undefined' ? 1440 : window.innerWidth)

  function handleResize() {
    viewportWidth.value = window.innerWidth
  }

  onMounted(() => {
    window.addEventListener('resize', handleResize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
  })

  const layoutMode = computed(() => resolveEditorLayout(viewportWidth.value))

  return {
    viewportWidth,
    layoutMode
  }
}

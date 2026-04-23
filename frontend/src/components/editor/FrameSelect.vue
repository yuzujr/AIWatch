<template>
  <div ref="rootRef" class="frame-select" :class="{ 'is-open': isOpen }">
    <button
      type="button"
      class="frame-select__trigger"
      :aria-expanded="String(isOpen)"
      aria-haspopup="listbox"
      @click="toggle"
    >
      <span>{{ currentLabel }}</span>
      <span class="frame-select__chevron" aria-hidden="true">⌄</span>
    </button>

    <div v-if="isOpen" class="frame-select__menu" role="listbox">
      <button
        v-for="frame in frames"
        :key="frame.id"
        type="button"
        class="frame-select__option"
        :class="{ active: frame.id === currentFrameId }"
        @click="selectFrame(frame.id)"
      >
        帧 #{{ frame.frame_index }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  frames: { type: Array, default: () => [] },
  currentFrameId: { type: Number, default: null }
})

const emit = defineEmits(['select'])

const isOpen = ref(false)
const rootRef = ref(null)

const currentFrame = computed(() => (
  props.frames.find((frame) => frame.id === props.currentFrameId) || props.frames[0] || null
))

const currentLabel = computed(() => (
  currentFrame.value ? `帧 #${currentFrame.value.frame_index}` : '选择帧'
))

function toggle() {
  isOpen.value = !isOpen.value
}

function selectFrame(frameId) {
  emit('select', frameId)
  isOpen.value = false
}

function handlePointerDown(event) {
  if (!rootRef.value?.contains(event.target)) {
    isOpen.value = false
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', handlePointerDown)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handlePointerDown)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.frame-select {
  position: relative;
  min-width: 140px;
}

.frame-select__trigger {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  padding: 10px 14px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.92);
  cursor: pointer;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.frame-select__trigger:hover,
.frame-select.is-open .frame-select__trigger {
  border-color: rgba(76, 141, 255, 0.36);
  box-shadow: 0 0 0 4px rgba(76, 141, 255, 0.12);
}

.frame-select__chevron {
  color: rgba(255, 255, 255, 0.62);
  font-size: 14px;
}

.frame-select__menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  z-index: 30;
  display: grid;
  gap: 4px;
  padding: 6px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(18, 22, 29, 0.98);
  box-shadow: 0 18px 38px rgba(0, 0, 0, 0.36);
}

.frame-select__option {
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.84);
  text-align: left;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease;
}

.frame-select__option:hover {
  background: rgba(255, 255, 255, 0.08);
  color: white;
}

.frame-select__option.active {
  background: linear-gradient(135deg, rgba(76, 141, 255, 0.88), rgba(47, 109, 219, 0.92));
  color: white;
}
</style>

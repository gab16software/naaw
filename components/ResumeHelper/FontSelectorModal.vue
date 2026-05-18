<script setup lang="ts">
import { onUnmounted, watch } from 'vue'

const props = defineProps<{
  visible: boolean
  fonts: Array<{ name: string; family: string }>
  selectedFontFamily: string
}>()

const emit = defineEmits<{
  close: []
  selectFont: [{ name: string; family: string }]
}>()

let previousBodyOverflow = ''

function syncBodyScrollLock(isOpen: boolean) {
  if (!process.client) {
    return
  }

  if (isOpen) {
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return
  }

  document.body.style.overflow = previousBodyOverflow
}

watch(
  () => props.visible,
  (visible) => {
    syncBodyScrollLock(visible)
  },
  { immediate: true }
)

onUnmounted(() => {
  syncBodyScrollLock(false)
})
</script>

<template>
  <div v-if="visible" class="builder-modal-backdrop" @click.self="emit('close')">
    <div class="builder-modal">
      <div class="builder-modal-header">
        <h3>Choose a font</h3>
        <button type="button" class="builder-icon-button" @click="emit('close')">Close</button>
      </div>
      <div class="builder-modal-body builder-font-grid">
        <button
          v-for="font in fonts"
          :key="font.family"
          type="button"
          class="builder-font-option"
          :class="{ 'builder-font-option-active': selectedFontFamily === font.family }"
          :style="{ fontFamily: font.family }"
          @click="emit('selectFont', font)"
        >
          <span>{{ font.name }}</span>
          <small>{{ font.family }}</small>
        </button>
      </div>
    </div>
  </div>
</template>

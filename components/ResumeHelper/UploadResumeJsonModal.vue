<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import { normalizeResumeJson } from '~/utils/resumeNormalization'

const props = defineProps<{
  visible: boolean
  resumeData: Record<string, any>
}>()

const emit = defineEmits<{
  close: []
  save: [Record<string, any>]
}>()

const rawJson = ref('')
const errorMessage = ref('')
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

    if (!visible) {
      return
    }

    rawJson.value = JSON.stringify(props.resumeData, null, 2)
    errorMessage.value = ''
  },
  { immediate: true }
)

onUnmounted(() => {
  syncBodyScrollLock(false)
})

function saveJson() {
  try {
    const parsed = JSON.parse(rawJson.value)
    emit('save', normalizeResumeJson(parsed))
    errorMessage.value = ''
  } catch {
    errorMessage.value = 'That does not look like valid JSON yet.'
  }
}
</script>

<template>
  <div v-if="visible" class="builder-modal-backdrop" @click.self="emit('close')">
    <div class="builder-modal builder-modal-wide">
      <div class="builder-modal-header">
        <h3>Edit JSON</h3>
        <button type="button" class="builder-icon-button" @click="emit('close')">Close</button>
      </div>
      <div class="builder-modal-body">
        <p class="builder-muted">
          Edit the current NAAW resume JSON directly. When you save it, missing fields are normalized into the current structure.
        </p>
        <textarea v-model="rawJson" class="builder-json-input" />
        <p v-if="errorMessage" class="builder-error">{{ errorMessage }}</p>
      </div>
      <div class="builder-modal-footer">
        <button type="button" class="builder-secondary-button" @click="emit('close')">Cancel</button>
        <button type="button" class="builder-primary-button" @click="saveJson">Save JSON</button>
      </div>
    </div>
  </div>
</template>

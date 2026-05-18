<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { normalizeResumeJson } from '~/utils/resumeNormalization'
import type { ResumeAiConfig } from '~/utils/resumeAiConfig'
import { createOperationRecord, type ResumeAiOperationRecord } from '~/utils/resumeAiSession'
import { buildResumeJsonInstruction, createOpenAiResponse, parseResumeJsonResponse, uploadFileToOpenAi } from '~/utils/resumeAi'

const props = defineProps<{
  visible: boolean
  authConfig: ResumeAiConfig
  sampleSchema: Record<string, any>
}>()

const emit = defineEmits<{
  close: []
  applyResume: [Record<string, any>]
  operationRecorded: [ResumeAiOperationRecord]
  busyChange: [boolean]
}>()

const importFile = ref<File | null>(null)
const importStatus = ref('')
const isImporting = ref(false)

const canUseAi = computed(
  () => props.authConfig.isVerified && props.authConfig.apiKey.trim() && props.authConfig.model.trim()
)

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

    importFile.value = null
    importStatus.value = ''
  },
  { immediate: true }
)

onUnmounted(() => {
  syncBodyScrollLock(false)
})

async function importResumeWithAi() {
  if (!canUseAi.value || !importFile.value) {
    return
  }

  isImporting.value = true
  emit('busyChange', true)
  importStatus.value = ''

  try {
    const uploadedFileId = await uploadFileToOpenAi(props.authConfig.apiKey, importFile.value)
    const payload = await createOpenAiResponse(
      props.authConfig,
      [
        {
          role: 'user',
          content: [
            {
              type: 'input_file',
              file_id: uploadedFileId
            },
            {
              type: 'input_text',
              text: buildResumeJsonInstruction(
                props.sampleSchema,
                'Extract the uploaded resume into a JSON object that fits the schema. Preserve as much concrete information as possible.'
              )
            }
          ]
        }
      ],
      'import'
    )

    const parsed = parseResumeJsonResponse(payload)
    emit('operationRecorded', createOperationRecord('import', payload.model || props.authConfig.model, props.authConfig.reasoningEffort, payload.usage))
    emit('applyResume', normalizeResumeJson(parsed))
  } catch (error) {
    importStatus.value = error instanceof Error ? error.message : 'AI resume import failed.'
  } finally {
    isImporting.value = false
    emit('busyChange', false)
  }
}
</script>

<template>
  <div v-if="visible" class="builder-modal-backdrop" @click.self="emit('close')">
    <div class="builder-modal builder-modal-wide">
      <div class="builder-modal-header">
        <h3>Import existing resume or CV</h3>
        <button type="button" class="builder-icon-button" @click="emit('close')">Close</button>
      </div>

      <div class="builder-modal-body builder-ai-body">
        <section class="builder-ai-section">
          <div>
            <h4>Convert an uploaded resume into NAAW JSON</h4>
            <p class="builder-muted">
              Upload a file and NAAW will ask your authenticated model to map it into the sample resume schema.
              <br />
              These AI calls may take anywhere from around 10 seconds to a couple of minutes depending on resume size, job description length, model speed, and
              network conditions. Please wait patiently and do not panic if the AI is not responding instantly.
            </p>
          </div>

          <label class="builder-field">
            <span class="builder-label">Resume file</span>
            <input
              class="builder-input builder-file-input"
              type="file"
              accept=".pdf,.doc,.docx,.txt,.md,.rtf,.json"
              :disabled="isImporting"
              @change="importFile = (($event.target as HTMLInputElement).files || [])[0] || null"
            />
          </label>

          <div class="builder-ai-inline-actions">
            <button type="button" class="builder-primary-button" :disabled="!canUseAi || !importFile || isImporting" @click="importResumeWithAi">
              {{ isImporting ? 'Importing...' : 'Import current resume with AI' }}
            </button>
            <span class="builder-ai-status" :class="{ 'builder-error': importStatus }">{{ importStatus }}</span>
          </div>

          <p class="builder-helper">
            Estimated cost uses the response usage report and the published per-token price for {{ props.authConfig.model }}.
          </p>
        </section>
      </div>
    </div>
  </div>
</template>

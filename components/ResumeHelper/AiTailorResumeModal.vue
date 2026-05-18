<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { normalizeResumeJson } from '~/utils/resumeNormalization'
import type { ResumeAiConfig } from '~/utils/resumeAiConfig'
import { createOperationRecord, type ResumeAiOperationRecord } from '~/utils/resumeAiSession'
import { buildResumeJsonInstruction, createOpenAiResponse, parseResumeJsonResponse } from '~/utils/resumeAi'

const props = defineProps<{
  visible: boolean
  authConfig: ResumeAiConfig
  resumeData: Record<string, any>
  sampleSchema: Record<string, any>
}>()

const emit = defineEmits<{
  close: []
  applyResume: [Record<string, any>]
  operationRecorded: [ResumeAiOperationRecord]
  busyChange: [boolean]
}>()

const jobDescription = ref('')
const tailorStatus = ref('')
const isTailoring = ref(false)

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

    tailorStatus.value = ''
  },
  { immediate: true }
)

onUnmounted(() => {
  syncBodyScrollLock(false)
})

async function tailorResumeWithAi() {
  if (!canUseAi.value || !jobDescription.value.trim()) {
    return
  }

  isTailoring.value = true
  emit('busyChange', true)
  tailorStatus.value = ''

  try {
    const payload = await createOpenAiResponse(
      props.authConfig,
      [
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: [
                buildResumeJsonInstruction(
                  props.sampleSchema,
                  [
                    'Rewrite the current resume to be ATS friendly and aligned to the job description.',
                    'Match relevant keywords naturally. Improve wording and emphasis, but do not invent facts.',
                    'For each work experience entry, keep responsibilities and achievements concise and generate at most 4 to 5 bullet points total where possible.',
                    'Do your best not to repeat the same idea across multiple bullets or sections.',
                    'Prefer STAR-style bullet points with measurable metrics whenever the source material supports them.',
                    'If you rewrite the professional summary, keep it optional and no longer than 15 words.'
                  ].join(' ')
                ),
                'Current resume JSON:',
                JSON.stringify(props.resumeData, null, 2),
                'Job description:',
                jobDescription.value.trim()
              ].join('\n\n')
            }
          ]
        }
      ],
      'tailor'
    )

    const parsed = parseResumeJsonResponse(payload)
    emit('operationRecorded', createOperationRecord('tailor', payload.model || props.authConfig.model, props.authConfig.reasoningEffort, payload.usage))
    emit('applyResume', normalizeResumeJson(parsed))
  } catch (error) {
    tailorStatus.value = error instanceof Error ? error.message : 'AI tailoring failed.'
  } finally {
    isTailoring.value = false
    emit('busyChange', false)
  }
}
</script>

<template>
  <div v-if="visible" class="builder-modal-backdrop" @click.self="emit('close')">
    <div class="builder-modal builder-modal-wide">
      <div class="builder-modal-header">
        <h3>Tailor resume to job description</h3>
        <button type="button" class="builder-icon-button" @click="emit('close')">Close</button>
      </div>

      <div class="builder-modal-body builder-ai-body">
        <section class="builder-ai-section">
          <div>
            <h4>Use AI Generation on the current resume</h4>
            <p class="builder-muted">
              Paste a job description and the current resume JSON will be rewritten toward it while staying truthful.
              <br />
              These AI calls may take anywhere from around 10 seconds to a couple of minutes depending on resume size, job description length, model speed, and
              network conditions. Please wait patiently and do not panic if the AI is not responding instantly.
            </p>
          </div>

          <label class="builder-field">
            <span class="builder-label">Job description</span>
            <textarea
              v-model="jobDescription"
              class="builder-textarea"
              rows="12"
              placeholder="Paste the target job description here..."
              :disabled="isTailoring"
            />
          </label>

          <div class="builder-ai-inline-actions">
            <button type="button" class="builder-primary-button" :disabled="!canUseAi || !jobDescription.trim() || isTailoring" @click="tailorResumeWithAi">
              {{ isTailoring ? 'Tailoring...' : 'Use AI Generation' }}
            </button>
            <span class="builder-ai-status" :class="{ 'builder-error': tailorStatus }">{{ tailorStatus }}</span>
          </div>

          <p class="builder-helper">
            Estimated cost uses the response usage report and the published per-token price for {{ props.authConfig.model }}.
          </p>
        </section>
      </div>
    </div>
  </div>
</template>

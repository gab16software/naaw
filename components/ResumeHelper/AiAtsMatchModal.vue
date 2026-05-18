<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import AtsScoreBar from '~/components/ResumeHelper/AtsScoreBar.vue'
import type { ResumeAiConfig } from '~/utils/resumeAiConfig'
import { createOperationRecord, type ResumeAiOperationRecord } from '~/utils/resumeAiSession'
import { createOpenAiResponse, parseResumeJsonResponse } from '~/utils/resumeAi'

const props = defineProps<{
  visible: boolean
  authConfig: ResumeAiConfig
  resumeData: Record<string, any>
}>()

const emit = defineEmits<{
  close: []
  operationRecorded: [ResumeAiOperationRecord]
  busyChange: [boolean]
}>()

const jobDescription = ref('')
const matchStatus = ref('')
const isChecking = ref(false)
const atsResult = ref<{
  score: number
  overallFeeling: string
  keywords: Array<{
    keyword: string
    status: 'found' | 'adjacent' | 'missing'
    matchedText: string
  }>
  suggestions: Array<{
    changeX: string
    toY: string
    becauseZ: string
  }>
} | null>(null)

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

    matchStatus.value = ''
    atsResult.value = null
  },
  { immediate: true }
)

onUnmounted(() => {
  syncBodyScrollLock(false)
})

async function checkAtsMatch() {
  if (!canUseAi.value || !jobDescription.value.trim()) {
    return
  }

  isChecking.value = true
  emit('busyChange', true)
  matchStatus.value = ''
  atsResult.value = null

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
                'Analyze the ATS match between this resume JSON and the job description.',
                'Return JSON only and do not use markdown fences.',
                'Use this exact shape:',
                JSON.stringify({
                  score: 82,
                  overallFeeling: 'Short summary of ATS alignment, keyword coverage, and likely recruiter impression.',
                  keywords: [
                    {
                      keyword: 'RabbitMQ',
                      status: 'adjacent',
                      matchedText: 'Azure Service Bus'
                    },
                    {
                      keyword: 'CI/CD',
                      status: 'found',
                      matchedText: 'CI/CD'
                    },
                    {
                      keyword: 'On-premises deployment',
                      status: 'missing',
                      matchedText: ''
                    }
                  ],
                  suggestions: [
                    {
                      changeX: 'Current resume text or section to improve',
                      toY: 'Suggested replacement or revision',
                      becauseZ: 'Why the change improves ATS alignment'
                    }
                  ]
                }, null, 2),
                'Rules:',
                '- score must be an integer from 0 to 100',
                '- overallFeeling must be concise',
                '- keywords must be an array of likely important keywords from the job description',
                '- for each keyword, status must be one of found, adjacent, missing',
                '- matchedText must contain the exact text found in the resume when status is found or adjacent',
                '- suggestions must be an array',
                '- do not invent experience or credentials',
                '- suggestions should be specific to the current resume and job description',
                'Current resume JSON:',
                JSON.stringify(props.resumeData, null, 2),
                'Job description:',
                jobDescription.value.trim()
              ].join('\n\n')
            }
          ]
        }
      ],
      'ats'
    )

    const parsed = parseResumeJsonResponse(payload) as Record<string, any>
    atsResult.value = {
      score: Number.isFinite(Number(parsed?.score)) ? Math.max(0, Math.min(100, Math.round(Number(parsed.score)))) : 0,
      overallFeeling: typeof parsed?.overallFeeling === 'string' ? parsed.overallFeeling.trim() : '',
      keywords: Array.isArray(parsed?.keywords)
        ? parsed.keywords
            .map((entry: any) => ({
              keyword: typeof entry?.keyword === 'string' ? entry.keyword.trim() : '',
              status:
                entry?.status === 'found' || entry?.status === 'adjacent' || entry?.status === 'missing'
                  ? entry.status
                  : 'missing',
              matchedText: typeof entry?.matchedText === 'string' ? entry.matchedText.trim() : ''
            }))
            .filter((entry: any) => entry.keyword)
        : [],
      suggestions: Array.isArray(parsed?.suggestions)
        ? parsed.suggestions
            .map((entry: any) => ({
              changeX: typeof entry?.changeX === 'string' ? entry.changeX.trim() : '',
              toY: typeof entry?.toY === 'string' ? entry.toY.trim() : '',
              becauseZ: typeof entry?.becauseZ === 'string' ? entry.becauseZ.trim() : ''
            }))
            .filter((entry: any) => entry.changeX || entry.toY || entry.becauseZ)
        : []
    }
    emit(
      'operationRecorded',
      createOperationRecord('ats', payload.model || props.authConfig.model, props.authConfig.reasoningEffort, payload.usage)
    )
  } catch (error) {
    matchStatus.value = error instanceof Error ? error.message : 'ATS match check failed.'
  } finally {
    isChecking.value = false
    emit('busyChange', false)
  }
}
</script>

<template>
  <div v-if="visible" class="builder-modal-backdrop" @click.self="emit('close')">
    <div class="builder-modal builder-modal-ats">
      <div class="builder-modal-header">
        <h3>Check ATS score for job description</h3>
        <button type="button" class="builder-icon-button" @click="emit('close')">Close</button>
      </div>

      <div class="builder-modal-body builder-ai-body">
        <section v-if="!atsResult" class="builder-ai-section">
          <div>
            <h4>Analyze the current resume against a job description</h4>
            <p class="builder-muted">
              Paste a job description and NAAW will ask your model to score the current resume JSON for ATS alignment and missing keyword coverage.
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
              :disabled="isChecking"
            />
          </label>

          <div class="builder-ai-inline-actions">
            <button type="button" class="builder-primary-button" :disabled="!canUseAi || !jobDescription.trim() || isChecking" @click="checkAtsMatch">
              {{ isChecking ? 'Checking...' : 'Check ATS score' }}
            </button>
            <span class="builder-ai-status" :class="{ 'builder-error': matchStatus }">{{ matchStatus }}</span>
          </div>

          <p class="builder-helper">
            Estimated cost uses the response usage report and the published per-token price for {{ props.authConfig.model }}.
          </p>
        </section>

        <section v-if="atsResult" class="builder-ai-section">
          <div class="builder-ats-result-head">
            <h4>ATS Score</h4>
          </div>

          <div class="builder-ats-score-wrap">
            <AtsScoreBar :score="atsResult.score" />
          </div>

          <div class="builder-ats-summary">
            <h5>Overall feeling</h5>
            <p>{{ atsResult.overallFeeling }}</p>
          </div>

          <div class="builder-ats-summary">
            <h5>Likely needed keywords</h5>
            <div class="builder-ats-keyword-list">
              <span
                v-for="(entry, index) in atsResult.keywords"
                :key="`${index}-${entry.keyword}`"
                class="builder-ats-keyword-badge"
                :class="{
                  'builder-ats-keyword-found': entry.status === 'found',
                  'builder-ats-keyword-adjacent': entry.status === 'adjacent',
                  'builder-ats-keyword-missing': entry.status === 'missing'
                }"
              >
                <strong>{{ entry.keyword }}</strong>
                <small v-if="entry.status === 'found'">Found: {{ entry.matchedText }}</small>
                <small v-else-if="entry.status === 'adjacent'">Adjacent: {{ entry.matchedText }}</small>
                <small v-else>Not found</small>
              </span>
            </div>
          </div>

          <div class="builder-ats-summary">
            <h5>Suggestions</h5>
            <div class="builder-usage-table-wrap">
              <table class="builder-usage-table">
                <thead>
                  <tr>
                    <th>Change X</th>
                    <th>To Y</th>
                    <th>Because Z</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(suggestion, index) in atsResult.suggestions" :key="`${index}-${suggestion.changeX}`">
                    <td>{{ suggestion.changeX }}</td>
                    <td>{{ suggestion.toY }}</td>
                    <td>{{ suggestion.becauseZ }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="builder-ai-inline-actions">
            <button type="button" class="builder-secondary-button" @click="atsResult = null">
              Check another job description
            </button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

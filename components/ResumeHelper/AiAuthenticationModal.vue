<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { RESUME_AI_MODEL_OPTIONS, type ResumeAiReasoningEffort } from '~/utils/resumeAiCatalog'
import { clearResumeAiConfig, getDefaultResumeAiConfig, loadResumeAiConfig, saveResumeAiConfig, type ResumeAiConfig } from '~/utils/resumeAiConfig'
import { createOpenAiResponse } from '~/utils/resumeAi'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
  authenticated: [ResumeAiConfig]
  busyChange: [boolean]
}>()

const apiKey = ref('')
const model = ref('gpt-4.1-mini')
const reasoningEffort = ref<ResumeAiReasoningEffort>('none')
const isVerified = ref(false)
const authMessage = ref('')
const isVerifying = ref(false)

const canVerify = computed(() => apiKey.value.trim() && model.value.trim())
const selectedModel = computed(
  () => RESUME_AI_MODEL_OPTIONS.find((option) => option.id === model.value) || RESUME_AI_MODEL_OPTIONS[0]
)
const sortedModelOptions = computed(() =>
  [...RESUME_AI_MODEL_OPTIONS].sort((left, right) => left.inputPricePerM - right.inputPricePerM)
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

function loadStoredConfig() {
  const config = loadResumeAiConfig()
  apiKey.value = config.apiKey
  model.value = config.model
  reasoningEffort.value = config.reasoningEffort
  isVerified.value = config.isVerified
  authMessage.value = config.isVerified
    ? 'Authentication already configured in this browser.'
    : ''
}

function currentConfig(): ResumeAiConfig {
  return {
    apiKey: apiKey.value.trim(),
    model: model.value.trim(),
    reasoningEffort: reasoningEffort.value,
    isVerified: isVerified.value
  }
}

watch(
  () => props.visible,
  (visible) => {
    syncBodyScrollLock(visible)

    if (!visible) {
      return
    }

    loadStoredConfig()
  },
  { immediate: true }
)

watch(model, (nextModel) => {
  if (!selectedModel.value.reasoningOptions.includes(reasoningEffort.value)) {
    reasoningEffort.value = selectedModel.value.reasoningOptions[0]
  }

  if (!nextModel.trim()) {
    model.value = 'gpt-4.1-mini'
  }
})

onUnmounted(() => {
  syncBodyScrollLock(false)
})

async function verifyAuthentication() {
  if (!canVerify.value) {
    return
  }

  isVerifying.value = true
  emit('busyChange', true)
  authMessage.value = ''

  try {
    await createOpenAiResponse(
      {
        apiKey: apiKey.value.trim(),
        model: model.value.trim(),
        reasoningEffort: reasoningEffort.value,
        isVerified: false
      },
      'Reply with OK.',
      'verify'
    )

    isVerified.value = true
    authMessage.value = 'Authentication succeeded. The key is stored only in this browser.'

    const verifiedConfig = currentConfig()
    saveResumeAiConfig(verifiedConfig)
    emit('authenticated', verifiedConfig)
  } catch (error) {
    isVerified.value = false
    authMessage.value = error instanceof Error ? error.message : 'Authentication failed.'

    const failedConfig = {
      ...getDefaultResumeAiConfig(),
      apiKey: apiKey.value.trim(),
      model: model.value.trim(),
      reasoningEffort: reasoningEffort.value
    }

    saveResumeAiConfig(failedConfig)
    emit('authenticated', failedConfig)
  } finally {
    isVerifying.value = false
    emit('busyChange', false)
  }
}

function logout() {
  apiKey.value = ''
  model.value = getDefaultResumeAiConfig().model
  reasoningEffort.value = getDefaultResumeAiConfig().reasoningEffort
  isVerified.value = false
  authMessage.value = 'Authentication cleared from this browser.'
  clearResumeAiConfig()
  emit('authenticated', getDefaultResumeAiConfig())
}
</script>

<template>
  <div v-if="visible" class="builder-modal-backdrop" @click.self="emit('close')">
    <div class="builder-modal builder-modal-auth">
      <div class="builder-modal-header">
        <h3>Login with API key</h3>
        <button type="button" class="builder-icon-button" @click="emit('close')">Close</button>
      </div>

      <div class="builder-modal-body builder-ai-body">
        <section class="builder-ai-section">
          <div>
            <h4>Bring your own OpenAI credentials</h4>
            <p class="builder-muted">
              Your API key stays in browser storage and is sent directly from this page to OpenAI only.
            </p>
          </div>

          <div class="builder-grid-two">
            <label class="builder-field">
              <span class="builder-label">OpenAI API key</span>
              <input v-model="apiKey" class="builder-input" type="password" autocomplete="off" :disabled="isVerifying" />
            </label>
            <label class="builder-field">
              <span class="builder-label">Model</span>
              <select v-model="model" class="builder-input builder-select" :disabled="isVerifying">
                <option v-for="option in RESUME_AI_MODEL_OPTIONS" :key="option.id" :value="option.id">
                  {{ option.label }} ({{ option.id }})
                </option>
              </select>
            </label>
          </div>

          <div class="builder-grid-two">
            <label class="builder-field">
              <span class="builder-label">Reasoning</span>
              <select v-model="reasoningEffort" class="builder-input builder-select" :disabled="isVerifying">
                <option v-for="option in selectedModel.reasoningOptions" :key="option" :value="option">
                  {{ option }}
                </option>
              </select>
            </label>
            <div class="builder-field">
              <span class="builder-label">Estimated price</span>
              <p class="builder-helper">
                {{ selectedModel.label }} costs ${{ selectedModel.inputPricePerM.toFixed(2) }}/1M input tokens,
                ${{ selectedModel.cachedInputPricePerM.toFixed(3) }}/1M cached input tokens, and
                ${{ selectedModel.outputPricePerM.toFixed(2) }}/1M output tokens.
              </p>
            </div>
          </div>

          <div class="builder-ai-inline-actions">
            <button type="button" class="builder-primary-button" :disabled="isVerifying || !canVerify" @click="verifyAuthentication">
              {{ isVerifying ? 'Verifying...' : 'Verify authentication' }}
            </button>
            <button type="button" class="builder-danger-button" :disabled="isVerifying || !isVerified" @click="logout">
              Logout
            </button>
            <span class="builder-ai-status" :class="{ 'builder-ai-status-success': isVerified, 'builder-error': authMessage && !isVerified }">
              {{ authMessage }}
            </span>
          </div>
        </section>

        <section class="builder-ai-section">
          <div>
            <h4>Saved model rates</h4>
            <p class="builder-muted">
              Current saved rates as of May 18, 2026. These are the prices NAAW uses for session cost estimates in this browser tab.
            </p>
          </div>

          <div class="builder-usage-table-wrap">
            <table class="builder-usage-table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Reasoning options</th>
                  <th>Input / 1M</th>
                  <th>Cached input / 1M</th>
                  <th>Output / 1M</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="option in sortedModelOptions" :key="option.id">
                  <td>{{ option.label }} ({{ option.id }})</td>
                  <td>{{ option.reasoningOptions.join(', ') }}</td>
                  <td>${{ option.inputPricePerM.toFixed(2) }}</td>
                  <td>${{ option.cachedInputPricePerM.toFixed(3) }}</td>
                  <td>${{ option.outputPricePerM.toFixed(2) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import sampleCV from '@/assets/SampleCV.json'
import AiAuthenticationModal from '~/components/ResumeHelper/AiAuthenticationModal.vue'
import AiAtsMatchModal from '~/components/ResumeHelper/AiAtsMatchModal.vue'
import AiGuideModal from '~/components/ResumeHelper/AiGuideModal.vue'
import AiResumeImportModal from '~/components/ResumeHelper/AiResumeImportModal.vue'
import AiTailorResumeModal from '~/components/ResumeHelper/AiTailorResumeModal.vue'
import AiUsageSummaryModal from '~/components/ResumeHelper/AiUsageSummaryModal.vue'
import EditDataComponent from '~/components/ResumeHelper/EditDataComponent.vue'
import PreviewResumeComponent from '~/components/ResumeHelper/PreviewResumeComponent.vue'
import UploadResumeJsonModal from '~/components/ResumeHelper/UploadResumeJsonModal.vue'
import { formatUsd } from '~/utils/resumeAiCatalog'
import { getDefaultResumeAiConfig, loadResumeAiConfig, type ResumeAiConfig } from '~/utils/resumeAiConfig'
import { estimateOperationRecordCost, loadResumeAiSessionOperations, saveResumeAiSessionOperations, type ResumeAiOperationRecord } from '~/utils/resumeAiSession'
import { normalizeResumeJson } from '~/utils/resumeNormalization'

const props = defineProps<{
  resumeData: Record<string, any>
}>()

const emit = defineEmits<{
  updateResume: [Record<string, any>]
}>()

const previewComponent = ref<any>(null)
const isJsonImportModalOpen = ref(false)
const isAiGuideModalOpen = ref(false)
const isAiAuthModalOpen = ref(false)
const isAiImportModalOpen = ref(false)
const isAiTailorModalOpen = ref(false)
const isAiAtsModalOpen = ref(false)
const isAiUsageModalOpen = ref(false)
const mobilePane = ref<'preview' | 'editor'>('preview')
const aiConfig = ref<ResumeAiConfig>(getDefaultResumeAiConfig())
const aiOperations = ref<ResumeAiOperationRecord[]>([])
const activeAiRequestCount = ref(0)

const isAiAuthenticated = computed(
  () => aiConfig.value.isVerified && aiConfig.value.apiKey.trim() && aiConfig.value.model.trim()
)
const aiSessionTotal = computed(() =>
  aiOperations.value.reduce((sum, operation) => sum + estimateOperationRecordCost(operation), 0)
)
const hasResumeChangedFromSample = computed(() => {
  const normalizedCurrent = normalizeResumeJson(props.resumeData)
  const normalizedSample = normalizeResumeJson(JSON.parse(JSON.stringify(sampleCV)))
  return JSON.stringify(normalizedCurrent) !== JSON.stringify(normalizedSample)
})
const aiStatusLabel = computed(() =>
  isAiAuthenticated.value ? `AI Connected (estimated API Key budget used so far: ${formatUsd(aiSessionTotal.value)})` : 'Login with API Key'
)
const isAiBusy = computed(() => activeAiRequestCount.value > 0)

onMounted(() => {
  aiConfig.value = loadResumeAiConfig()
  aiOperations.value = loadResumeAiSessionOperations()
})

function updateResume(updatedData: Record<string, any>) {
  emit('updateResume', updatedData)
}

function handleUpdatedResume(updatedResume: Record<string, any>) {
  updateResume(updatedResume)
  isJsonImportModalOpen.value = false
  isAiImportModalOpen.value = false
  isAiTailorModalOpen.value = false
  isAiAtsModalOpen.value = false
  mobilePane.value = 'preview'
}

function handleAiAuthenticated(updatedConfig: ResumeAiConfig) {
  aiConfig.value = updatedConfig
}

function handleAiButtonClick() {
  if (isAiAuthenticated.value) {
    isAiUsageModalOpen.value = true
    return
  }

  isAiAuthModalOpen.value = true
}

function handleOperationRecorded(operation: ResumeAiOperationRecord) {
  aiOperations.value = [operation, ...aiOperations.value]
  saveResumeAiSessionOperations(aiOperations.value)
}

function clearAiSessionOperations() {
  aiOperations.value = []
  saveResumeAiSessionOperations([])
}

function handleAiBusyChange(isBusy: boolean) {
  if (isBusy) {
    activeAiRequestCount.value += 1
    return
  }

  activeAiRequestCount.value = Math.max(0, activeAiRequestCount.value - 1)
}
</script>

<template>
  <main class="builder-page-shell">
    <div v-if="isAiBusy" class="builder-ai-loading-overlay" aria-live="polite" aria-busy="true">
      <div class="builder-ai-loading-card">
        <span class="builder-ai-spinner" />
        <p>Working on your AI request...</p>
      </div>
    </div>

    <section class="builder-hero">
      <div class="builder-hero-copy">
        <SiteBrand compact />
        <h1>One editor, one template, zero added fees.</h1>
        <p class="builder-muted">
          This page is an <a class="builder-eyebrow" href="https://github.com/gab16software/naaw">open source</a> AI wrapper that you can use to build your ATS friendly resumes using your pre-existing API token from Open AI. Bring
          your own API key and make API calls straight from the browser, the app will use up the fonts you prepaid for the API key. For safety, you can even create a new API key with a low budget assigned to it, like $1-$5. A tailoring request typically uses less than one cent. 
          <br />
          We(the <a class="builder-eyebrow" href="https://atshelper.com">ATSHelper</a> team)do not save or receive any data from this tool, you send requests directly to your AI provider.
          The advantage is simple: rather than pay 10-20 dollars monthly for the same feature from a branded AI wrapper, you can get it directly from the source
          (ChatGPT in this case) and just pay for your usage directly to ChatGPT. We don't touch the money nor the data.
          <br />
          You should edit and review what the AI came up with after using the tailoring features, never trust AI blindly, as advanced as it may be.
        </p>
      </div>

      <div class="builder-hero-actions builder-hero-actions-ai">
        <button type="button" class="builder-ai-badge builder-ai-badge-button" @click="isAiGuideModalOpen = true">AI Features Overview</button>
        <button
          type="button"
          :class="isAiAuthenticated ? 'builder-success-button' : 'builder-primary-button'"
          @click="handleAiButtonClick"
        >
          {{ aiStatusLabel }}
        </button>
        <button
          type="button"
          class="builder-secondary-button"
          :class="{ 'builder-secondary-button-muted': !isAiAuthenticated }"
          :disabled="!isAiAuthenticated"
          @click="isAiImportModalOpen = true"
        >
          Import existing resume or CV
        </button>
        <button
          type="button"
          class="builder-secondary-button"
          :class="{ 'builder-secondary-button-muted': !isAiAuthenticated }"
          :disabled="!isAiAuthenticated"
          @click="isAiTailorModalOpen = true"
        >
          Tailor resume to job description
        </button>
        <button
          type="button"
          class="builder-secondary-button"
          :class="{ 'builder-secondary-button-muted': !isAiAuthenticated || !hasResumeChangedFromSample }"
          :disabled="!isAiAuthenticated || !hasResumeChangedFromSample"
          @click="isAiAtsModalOpen = true"
        >
          Check ATS score for job description
        </button>
      </div>
    </section>

    <div class="builder-mobile-tabs">
      <button
        type="button"
        class="builder-tab-button"
        :class="{ 'builder-tab-button-active': mobilePane === 'preview' }"
        @click="mobilePane = 'preview'"
      >
        Preview
      </button>
      <button
        type="button"
        class="builder-tab-button"
        :class="{ 'builder-tab-button-active': mobilePane === 'editor' }"
        @click="mobilePane = 'editor'"
      >
        Editor
      </button>
    </div>

    <section class="builder-workspace">
      <div class="builder-workspace-pane builder-workspace-preview" :class="{ 'builder-pane-hidden-mobile': mobilePane !== 'preview' }">
        <PreviewResumeComponent
          ref="previewComponent"
          :resume-data="props.resumeData"
          @open-editor="mobilePane = 'editor'"
          @open-json-import="isJsonImportModalOpen = true"
          @update-resume="updateResume"
        />
      </div>

      <div class="builder-workspace-pane builder-workspace-editor" :class="{ 'builder-pane-hidden-mobile': mobilePane !== 'editor' }">
        <EditDataComponent
          :resume-data="props.resumeData"
          @open-json-import="isJsonImportModalOpen = true"
          @update-resume="updateResume"
        />
      </div>
    </section>

    <UploadResumeJsonModal
      :visible="isJsonImportModalOpen"
      :resume-data="props.resumeData"
      @close="isJsonImportModalOpen = false"
      @save="handleUpdatedResume"
    />

    <AiGuideModal
      :visible="isAiGuideModalOpen"
      @close="isAiGuideModalOpen = false"
    />

    <AiAuthenticationModal
      :visible="isAiAuthModalOpen"
      @close="isAiAuthModalOpen = false"
      @authenticated="handleAiAuthenticated"
      @busy-change="handleAiBusyChange"
    />

    <AiUsageSummaryModal
      :visible="isAiUsageModalOpen"
      :operations="aiOperations"
      @close="isAiUsageModalOpen = false"
      @open-settings="isAiUsageModalOpen = false; isAiAuthModalOpen = true"
      @clear-session="clearAiSessionOperations"
    />

    <AiResumeImportModal
      :visible="isAiImportModalOpen"
      :auth-config="aiConfig"
      :sample-schema="sampleCV"
      @close="isAiImportModalOpen = false"
      @apply-resume="handleUpdatedResume"
      @operation-recorded="handleOperationRecorded"
      @busy-change="handleAiBusyChange"
    />

    <AiTailorResumeModal
      :visible="isAiTailorModalOpen"
      :auth-config="aiConfig"
      :resume-data="props.resumeData"
      :sample-schema="sampleCV"
      @close="isAiTailorModalOpen = false"
      @apply-resume="handleUpdatedResume"
      @operation-recorded="handleOperationRecorded"
      @busy-change="handleAiBusyChange"
    />

    <AiAtsMatchModal
      :visible="isAiAtsModalOpen"
      :auth-config="aiConfig"
      :resume-data="props.resumeData"
      @close="isAiAtsModalOpen = false"
      @operation-recorded="handleOperationRecorded"
      @busy-change="handleAiBusyChange"
    />
  </main>
</template>

<script setup lang="ts">
import { usePdf } from '@ceereals/vue-pdf'
import { h, ref, watch } from 'vue'
import FontSelectorModal from '~/components/ResumeHelper/FontSelectorModal.vue'
import Resume4PdfDocument from '~/components/ResumeHelper/PdfDocuments/Resume4PdfDocument'
import Resume4 from '~/components/ResumeHelper/Templates/Resume4.vue'
import {
  DEFAULT_RESUME_FONT_FAMILY,
  DEFAULT_RESUME_FONT_SIZE_OFFSET,
  MAX_RESUME_FONT_SIZE_OFFSET,
  MIN_RESUME_FONT_SIZE_OFFSET,
  RESUME_FONT_OPTIONS,
  RESUME_FONT_SIZE_STEP,
  normalizeResumeAppearance,
  normalizeResumeFontFamily,
  normalizeResumeFontSizeOffset
} from '~/utils/resumeAppearance'
import { registerResumePdfFonts } from '~/utils/resumePdfFonts'

const props = defineProps<{
  resumeData: Record<string, any>
}>()

const emit = defineEmits<{
  openEditor: []
  openJsonImport: []
  updateResume: [Record<string, any>]
}>()

const isFontModalOpen = ref(false)
const isGeneratingPdf = ref(false)
const selectedFont = ref(DEFAULT_RESUME_FONT_FAMILY)
const fontSizeOffset = ref(DEFAULT_RESUME_FONT_SIZE_OFFSET)

function emitResumeAppearanceUpdate(overrides: Record<string, any> = {}) {
  const nextResume = {
    ...props.resumeData,
    ...normalizeResumeAppearance(props.resumeData),
    ...overrides
  }

  const hasChanged =
    nextResume.templateId !== props.resumeData.templateId ||
    nextResume.fontFamily !== props.resumeData.fontFamily ||
    nextResume.fontSizeOffset !== props.resumeData.fontSizeOffset

  if (hasChanged) {
    emit('updateResume', JSON.parse(JSON.stringify(nextResume)))
  }
}

function syncResumeAppearanceFromData() {
  const appearance = normalizeResumeAppearance(props.resumeData)
  selectedFont.value = appearance.fontFamily
  fontSizeOffset.value = appearance.fontSizeOffset
  emitResumeAppearanceUpdate(appearance)
}

function handleFontSelected(font: { family: string }) {
  selectedFont.value = normalizeResumeFontFamily(font.family)
  emitResumeAppearanceUpdate({ fontFamily: selectedFont.value })
  isFontModalOpen.value = false
}

function increaseFontSize() {
  if (fontSizeOffset.value >= MAX_RESUME_FONT_SIZE_OFFSET) {
    return
  }

  fontSizeOffset.value = normalizeResumeFontSizeOffset(fontSizeOffset.value + RESUME_FONT_SIZE_STEP)
  emitResumeAppearanceUpdate({ fontSizeOffset: fontSizeOffset.value })
}

function decreaseFontSize() {
  if (fontSizeOffset.value <= MIN_RESUME_FONT_SIZE_OFFSET) {
    return
  }

  fontSizeOffset.value = normalizeResumeFontSizeOffset(fontSizeOffset.value - RESUME_FONT_SIZE_STEP)
  emitResumeAppearanceUpdate({ fontSizeOffset: fontSizeOffset.value })
}

function generateJson() {
  const blob = new Blob([JSON.stringify(props.resumeData, null, 2)], {
    type: 'application/json'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'resume.json'
  link.click()
  URL.revokeObjectURL(url)
}

function getResumeTitle() {
  const metadata = props.resumeData.sections.find((section: Record<string, any>) => section.name === 'userMetadata')
  return metadata?.content?.fullName?.trim() || 'Resume'
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.target = '_self'
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => {
    window.URL.revokeObjectURL(url)
  }, 1000)
}

async function printResume() {
  if (!process.client || isGeneratingPdf.value) {
    return
  }

  isGeneratingPdf.value = true

  try {
    registerResumePdfFonts()

    const documentVNode = h(Resume4PdfDocument, {
      data: props.resumeData,
      title: getResumeTitle(),
      selectedFont: selectedFont.value,
      fontSizeOffset: fontSizeOffset.value
    })

    const pdf = usePdf(documentVNode, {
      reactive: false,
      enableProvideBridge: false
    })

    try {
      await pdf.execute(true)

      if (!pdf.blob.value) {
        throw new Error('PDF blob was not generated.')
      }

      downloadBlob(pdf.blob.value, `${getResumeTitle()}.pdf`)
    } finally {
      pdf.unmount()
    }
  } finally {
    isGeneratingPdf.value = false
  }
}

defineExpose({
  generateJson,
  printResume,
  increaseFontSize,
  decreaseFontSize,
  openFontModal: () => {
    isFontModalOpen.value = true
  }
})

watch(
  () => props.resumeData,
  () => syncResumeAppearanceFromData(),
  { immediate: true, deep: true }
)
</script>

<template>
  <section class="builder-preview-card">
    <div class="builder-preview-toolbar">
      <div>
        <h2>Live preview</h2>
        <p class="builder-muted">Single-template builder adapted from ATSHelper, simplified for NAAW.</p>
      </div>
      <div class="builder-preview-toolbar-actions">
        <button type="button" class="builder-secondary-button" @click="emit('openJsonImport')">Edit JSON</button>
      </div>
    </div>

    <div class="builder-side-actions">
      <button type="button" class="builder-primary-button" :disabled="isGeneratingPdf" @click="printResume">
        {{ isGeneratingPdf ? 'Generating PDF...' : 'Download PDF' }}
      </button>
      <button type="button" class="builder-primary-button" @click="generateJson">Download JSON</button>
      <button type="button" class="builder-icon-button" @click="isFontModalOpen = true">Change font</button>
      <button type="button" class="builder-icon-button" @click="increaseFontSize">Larger Text</button>
      <button type="button" class="builder-icon-button" @click="decreaseFontSize">Smaller Text</button>
    </div>

    <div class="builder-preview-stage">
      <div
        class="builder-preview-shell"
        :style="{
          fontFamily: selectedFont,
          '--resume-font-offset': `${fontSizeOffset}px`
        }"
      >
        <Resume4 :data="resumeData" />
      </div>
    </div>

    <FontSelectorModal
      :visible="isFontModalOpen"
      :fonts="[...RESUME_FONT_OPTIONS]"
      :selected-font-family="selectedFont"
      @close="isFontModalOpen = false"
      @select-font="handleFontSelected"
    />
  </section>
</template>

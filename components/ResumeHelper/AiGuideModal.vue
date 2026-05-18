<script setup lang="ts">
import { onUnmounted, watch } from 'vue'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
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
    <div class="builder-modal builder-modal-guide">
      <div class="builder-modal-header">
        <h3>How AI Features Work</h3>
        <button type="button" class="builder-icon-button" @click="emit('close')">Close</button>
      </div>

      <div class="builder-modal-body builder-ai-body">
        <section class="builder-ai-section">
          <div>
            <h4>1. Connect your own model</h4>
            <p class="builder-muted">
              Use the <strong>Login with API Key</strong> button to store your OpenAI API key in this browser only. NAAW sends requests directly from your browser to
              OpenAI and does not proxy or store your resume content on an app server.
              <br />
              This creates a local session which can then estimate your usage cost, so you know how much money you're spending.
            </p>
          </div>
        </section>

        <section class="builder-ai-section">
          <div>
            <h4>2. Import or tailor</h4>
            <p class="builder-muted">
              After authentication, you can import an existing resume into the NAAW JSON schema or tailor the current resume to a job description. Everything
              stays editable afterwards, so you can review and correct anything the model gets wrong.
            </p>
          </div>
        </section>

        <section class="builder-ai-section">
          <div>
            <h4>3. Score ATS fit after editing</h4>
            <p class="builder-muted">
              After the initial sample resume is changed in a meaningful way, the ATS score option unlocks. That check can give you an ATS score, a keyword
              match summary, and suggestions for editing the resume against a pasted job description.
            </p>
          </div>
        </section>

        <section class="builder-ai-section">
          <div>
            <h4>4. Watch usage and cost</h4>
            <p class="builder-muted">
              The green <strong>AI Connected</strong> button shows your current session estimate. Click it to open the usage table and review token usage and
              estimated cost per operation for this browser tab.
              <br />
              OpenAI sends back token counts for the requests we send, and we make an estimation based on the publicly available costs for each of their model.
            </p>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

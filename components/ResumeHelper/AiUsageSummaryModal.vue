<script setup lang="ts">
import { computed, onUnmounted, watch } from 'vue'
import { formatUsd } from '~/utils/resumeAiCatalog'
import { estimateOperationRecordCost, getOperationLabel, type ResumeAiOperationRecord } from '~/utils/resumeAiSession'

const props = defineProps<{
  visible: boolean
  operations: ResumeAiOperationRecord[]
}>()

const emit = defineEmits<{
  close: []
  openSettings: []
  clearSession: []
}>()

const normalizedOperations = computed(() =>
  props.operations.map((operation) => ({
    ...operation,
    estimatedCostUsd: estimateOperationRecordCost(operation)
  }))
)

const totalCost = computed(() =>
  normalizedOperations.value.reduce((sum, operation) => sum + operation.estimatedCostUsd, 0)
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
  },
  { immediate: true }
)

onUnmounted(() => {
  syncBodyScrollLock(false)
})

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleString()
}
</script>

<template>
  <div v-if="visible" class="builder-modal-backdrop" @click.self="emit('close')">
    <div class="builder-modal builder-modal-usage">
      <div class="builder-modal-header">
        <div>
          <h3>AI session usage</h3>
          <p class="builder-muted">Session total for this browser tab: {{ formatUsd(totalCost) }}</p>
        </div>
        <button type="button" class="builder-icon-button" @click="emit('close')">Close</button>
      </div>

      <div class="builder-modal-body builder-ai-body">
        <div class="builder-ai-inline-actions">
          <button type="button" class="builder-secondary-button" @click="emit('openSettings')">AI settings</button>
          <button type="button" class="builder-secondary-button" :disabled="!operations.length" @click="emit('clearSession')">Clear session total</button>
        </div>

        <section class="builder-ai-section">
          <div v-if="normalizedOperations.length" class="builder-usage-table-wrap">
            <table class="builder-usage-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Operation</th>
                  <th>Model</th>
                  <th>Reasoning</th>
                  <th>Input</th>
                  <th>Cached</th>
                  <th>Output</th>
                  <th>Total</th>
                  <th>Estimated cost</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="operation in normalizedOperations" :key="operation.id">
                  <td>{{ formatDate(operation.createdAt) }}</td>
                  <td>{{ getOperationLabel(operation.type) }}</td>
                  <td>{{ operation.model }}</td>
                  <td>{{ operation.reasoningEffort }}</td>
                  <td>{{ operation.inputTokens.toLocaleString() }}</td>
                  <td>{{ operation.cachedInputTokens.toLocaleString() }}</td>
                  <td>{{ operation.outputTokens.toLocaleString() }}</td>
                  <td>{{ operation.totalTokens.toLocaleString() }}</td>
                  <td>{{ formatUsd(operation.estimatedCostUsd) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p v-else class="builder-muted">
            No billable AI operations have been completed in this tab yet.
          </p>
        </section>
      </div>
    </div>
  </div>
</template>

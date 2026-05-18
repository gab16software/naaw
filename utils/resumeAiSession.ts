import { findResumeAiModelOption } from '~/utils/resumeAiCatalog'
import type { ResumeAiReasoningEffort } from '~/utils/resumeAiCatalog'

export type ResumeAiOperationType = 'import' | 'tailor' | 'ats'

export type ResumeAiOperationRecord = {
  id: string
  type: ResumeAiOperationType
  model: string
  reasoningEffort: ResumeAiReasoningEffort
  createdAt: string
  inputTokens: number
  cachedInputTokens: number
  outputTokens: number
  totalTokens: number
  estimatedCostUsd: number
}

const SESSION_STORAGE_KEY = 'naaw-ai-session-operations'

export function estimateOperationCost(
  model: string,
  usage?: {
    input_tokens?: number
    output_tokens?: number
    total_tokens?: number
    input_tokens_details?: { cached_tokens?: number }
  }
) {
  if (!usage) {
    return 0
  }

  const pricing = findResumeAiModelOption(model)
  if (!pricing) {
    return 0
  }

  const inputTokens = usage.input_tokens || 0
  const cachedInputTokens = usage.input_tokens_details?.cached_tokens || 0
  const uncachedInputTokens = Math.max(0, inputTokens - cachedInputTokens)
  const outputTokens = usage.output_tokens || 0

  return (
    (uncachedInputTokens / 1_000_000) * pricing.inputPricePerM +
    (cachedInputTokens / 1_000_000) * pricing.cachedInputPricePerM +
    (outputTokens / 1_000_000) * pricing.outputPricePerM
  )
}

export function estimateOperationRecordCost(operation: Pick<ResumeAiOperationRecord, 'model' | 'inputTokens' | 'cachedInputTokens' | 'outputTokens'>) {
  return estimateOperationCost(operation.model, {
    input_tokens: operation.inputTokens,
    output_tokens: operation.outputTokens,
    input_tokens_details: {
      cached_tokens: operation.cachedInputTokens
    }
  })
}

export function createOperationRecord(
  type: ResumeAiOperationType,
  model: string,
  reasoningEffort: ResumeAiReasoningEffort,
  usage?: {
    input_tokens?: number
    output_tokens?: number
    total_tokens?: number
    input_tokens_details?: { cached_tokens?: number }
  }
) {
  return {
    id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    model,
    reasoningEffort,
    createdAt: new Date().toISOString(),
    inputTokens: usage?.input_tokens || 0,
    cachedInputTokens: usage?.input_tokens_details?.cached_tokens || 0,
    outputTokens: usage?.output_tokens || 0,
    totalTokens: usage?.total_tokens || 0,
    estimatedCostUsd: estimateOperationCost(model, usage)
  } satisfies ResumeAiOperationRecord
}

export function loadResumeAiSessionOperations() {
  if (typeof window === 'undefined') {
    return [] as ResumeAiOperationRecord[]
  }

  const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
  if (!raw) {
    return []
  }

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.map((operation) => {
      const normalizedOperation = {
        id: typeof operation?.id === 'string' ? operation.id : `op-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        type: operation?.type === 'import' || operation?.type === 'tailor' || operation?.type === 'ats' ? operation.type : 'tailor',
        model: typeof operation?.model === 'string' ? operation.model : '',
        reasoningEffort:
          operation?.reasoningEffort === 'low' ||
          operation?.reasoningEffort === 'medium' ||
          operation?.reasoningEffort === 'high' ||
          operation?.reasoningEffort === 'xhigh'
            ? operation.reasoningEffort
            : 'none',
        createdAt: typeof operation?.createdAt === 'string' ? operation.createdAt : new Date().toISOString(),
        inputTokens: Number(operation?.inputTokens) || 0,
        cachedInputTokens: Number(operation?.cachedInputTokens) || 0,
        outputTokens: Number(operation?.outputTokens) || 0,
        totalTokens: Number(operation?.totalTokens) || 0,
        estimatedCostUsd: 0
      } satisfies ResumeAiOperationRecord

      return {
        ...normalizedOperation,
        estimatedCostUsd: estimateOperationRecordCost(normalizedOperation)
      } satisfies ResumeAiOperationRecord
    })
  } catch {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
    return []
  }
}

export function saveResumeAiSessionOperations(operations: ResumeAiOperationRecord[]) {
  if (typeof window === 'undefined') {
    return
  }

  window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(operations))
}

export function getOperationLabel(type: ResumeAiOperationType) {
  if (type === 'import') {
    return 'Import CV'
  }

  if (type === 'tailor') {
    return 'Tailor CV'
  }

  return 'ATS Score Check'
}

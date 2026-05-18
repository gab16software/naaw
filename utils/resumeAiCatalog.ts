export type ResumeAiReasoningEffort = 'none' | 'low' | 'medium' | 'high' | 'xhigh'

export type ResumeAiModelOption = {
  id: string
  label: string
  inputPricePerM: number
  cachedInputPricePerM: number
  outputPricePerM: number
  supportsReasoningParameter: boolean
  reasoningOptions: ResumeAiReasoningEffort[]
}

export const RESUME_AI_MODEL_OPTIONS: ResumeAiModelOption[] = [
  {
    id: 'gpt-4.1-mini',
    label: 'GPT-4.1 mini',
    inputPricePerM: 0.4,
    cachedInputPricePerM: 0.1,
    outputPricePerM: 1.6,
    supportsReasoningParameter: false,
    reasoningOptions: ['none']
  },
  {
    id: 'gpt-5.5',
    label: 'GPT-5.5',
    inputPricePerM: 5,
    cachedInputPricePerM: 0.5,
    outputPricePerM: 30,
    supportsReasoningParameter: true,
    reasoningOptions: ['none', 'low', 'medium', 'high', 'xhigh']
  },
  {
    id: 'gpt-5.4',
    label: 'GPT-5.4',
    inputPricePerM: 2.5,
    cachedInputPricePerM: 0.25,
    outputPricePerM: 15,
    supportsReasoningParameter: true,
    reasoningOptions: ['none', 'low', 'medium', 'high', 'xhigh']
  },
  {
    id: 'gpt-5.4-mini',
    label: 'GPT-5.4 mini',
    inputPricePerM: 0.75,
    cachedInputPricePerM: 0.075,
    outputPricePerM: 4.5,
    supportsReasoningParameter: true,
    reasoningOptions: ['none', 'low', 'medium', 'high', 'xhigh']
  }
]

export function findResumeAiModelOption(modelId: string) {
  return RESUME_AI_MODEL_OPTIONS.find((option) => modelId === option.id || modelId.startsWith(`${option.id}-`))
}

export function formatUsd(amount: number) {
  if (amount === 0) {
    return '$0.00'
  }

  if (amount < 0.01) {
    return `$${amount.toFixed(4)}`
  }

  return `$${amount.toFixed(2)}`
}

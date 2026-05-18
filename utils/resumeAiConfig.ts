export type ResumeAiConfig = {
  apiKey: string
  model: string
  reasoningEffort: 'none' | 'low' | 'medium' | 'high' | 'xhigh'
  isVerified: boolean
}

export const RESUME_AI_CONFIG_STORAGE_KEY = 'naaw-openai-config'

export function getDefaultResumeAiConfig(): ResumeAiConfig {
  return {
    apiKey: '',
    model: 'gpt-4.1-mini',
    reasoningEffort: 'none',
    isVerified: false
  }
}

export function loadResumeAiConfig(): ResumeAiConfig {
  if (typeof window === 'undefined') {
    return getDefaultResumeAiConfig()
  }

  const rawConfig = window.localStorage.getItem(RESUME_AI_CONFIG_STORAGE_KEY)
  if (!rawConfig) {
    return getDefaultResumeAiConfig()
  }

  try {
    const parsed = JSON.parse(rawConfig)
    return {
      apiKey: typeof parsed?.apiKey === 'string' ? parsed.apiKey : '',
      model: typeof parsed?.model === 'string' && parsed.model.trim() ? parsed.model : 'gpt-4.1-mini',
      reasoningEffort:
        parsed?.reasoningEffort === 'low' ||
        parsed?.reasoningEffort === 'medium' ||
        parsed?.reasoningEffort === 'high' ||
        parsed?.reasoningEffort === 'xhigh'
          ? parsed.reasoningEffort
          : 'none',
      isVerified: Boolean(parsed?.isVerified)
    }
  } catch {
    window.localStorage.removeItem(RESUME_AI_CONFIG_STORAGE_KEY)
    return getDefaultResumeAiConfig()
  }
}

export function saveResumeAiConfig(config: ResumeAiConfig) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(
    RESUME_AI_CONFIG_STORAGE_KEY,
    JSON.stringify({
      apiKey: config.apiKey.trim(),
      model: config.model.trim(),
      reasoningEffort: config.reasoningEffort,
      isVerified: config.isVerified
    })
  )
}

export function clearResumeAiConfig() {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(RESUME_AI_CONFIG_STORAGE_KEY)
}

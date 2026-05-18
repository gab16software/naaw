import { findResumeAiModelOption } from '~/utils/resumeAiCatalog'
import type { ResumeAiConfig } from '~/utils/resumeAiConfig'

export async function createOpenAiResponse(
  config: ResumeAiConfig,
  input: Array<Record<string, any>> | string,
  purpose: 'verify' | 'import' | 'tailor' | 'ats'
) {
  const modelOption = findResumeAiModelOption(config.model.trim())
  const requestBody: Record<string, any> = {
    model: config.model.trim(),
    input,
    store: false,
    max_output_tokens: purpose === 'verify' ? 32 : 6000,
    text: purpose === 'verify'
      ? { format: { type: 'text' } }
      : purpose === 'ats'
        ? { format: { type: 'json_object' } }
        : { format: { type: 'json_object' } }
  }

  if (modelOption?.supportsReasoningParameter) {
    requestBody.reasoning = {
      effort: config.reasoningEffort
    }
  }

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey.trim()}`
    },
    body: JSON.stringify(requestBody)
  })

  const payload = await response.json()
  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `OpenAI request failed with status ${response.status}.`
    throw new Error(message)
  }

  return payload
}

export async function uploadFileToOpenAi(apiKey: string, file: File) {
  const formData = new FormData()
  formData.append('purpose', 'user_data')
  formData.append('file', file)

  const response = await fetch('https://api.openai.com/v1/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`
    },
    body: formData
  })

  const payload = await response.json()
  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `OpenAI file upload failed with status ${response.status}.`
    throw new Error(message)
  }

  if (!payload?.id) {
    throw new Error('OpenAI file upload did not return a file id.')
  }

  return payload.id as string
}

export function extractResponseText(payload: Record<string, any>) {
  if (typeof payload.output_text === 'string' && payload.output_text.trim()) {
    return payload.output_text
  }

  const outputItems = Array.isArray(payload.output) ? payload.output : []
  const textParts: string[] = []

  for (const item of outputItems) {
    const contentItems = Array.isArray(item?.content) ? item.content : []
    for (const contentItem of contentItems) {
      if (typeof contentItem?.text === 'string') {
        textParts.push(contentItem.text)
      }
      if (typeof contentItem?.value === 'string') {
        textParts.push(contentItem.value)
      }
    }
  }

  return textParts.join('\n').trim()
}

export function parseResumeJsonResponse(payload: Record<string, any>) {
  const responseText = extractResponseText(payload)
  const cleanedText = responseText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  return JSON.parse(cleanedText)
}

export function buildResumeJsonInstruction(sampleSchema: Record<string, any>, extraInstruction: string) {
  return [
    'Return JSON only.',
    'Match the structure of this schema example as closely as possible.',
    'Do not wrap the JSON in markdown fences.',
    'Preserve truthfulness. Do not invent employers, dates, degrees, or certifications.',
    extraInstruction,
    'Schema example:',
    JSON.stringify(sampleSchema, null, 2)
  ].join('\n\n')
}

export const RESUME_TEMPLATES = [
  {
    id: 'Resume4',
    title: 'Compact Classic',
    description: 'A single clean resume layout adapted from the ATSHelper builder.'
  }
] as const

export const DEFAULT_RESUME_TEMPLATE_ID = 'Resume4'

export const RESUME_FONT_OPTIONS = [
  { name: 'Open Sans', family: 'Open Sans' },
  { name: 'Inter', family: 'Inter' },
  { name: 'Roboto', family: 'Roboto' },
  { name: 'Lora', family: 'Lora' }
] as const

export const DEFAULT_RESUME_FONT_FAMILY = 'Open Sans'
export const DEFAULT_RESUME_FONT_SIZE_OFFSET = 0
export const MIN_RESUME_FONT_SIZE_OFFSET = -4
export const MAX_RESUME_FONT_SIZE_OFFSET = 6
export const RESUME_FONT_SIZE_STEP = 2

const availableTemplateIds = new Set(RESUME_TEMPLATES.map((template) => template.id))
const availableFontFamilies = new Set(RESUME_FONT_OPTIONS.map((font) => font.family))

export function normalizeResumeTemplateId(value: unknown) {
  return typeof value === 'string' && availableTemplateIds.has(value)
    ? value
    : DEFAULT_RESUME_TEMPLATE_ID
}

export function normalizeResumeFontFamily(value: unknown) {
  return typeof value === 'string' && availableFontFamilies.has(value)
    ? value
    : DEFAULT_RESUME_FONT_FAMILY
}

export function normalizeResumeFontSizeOffset(value: unknown) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return DEFAULT_RESUME_FONT_SIZE_OFFSET
  }

  const normalizedValue = Math.trunc(value)
  const isWithinRange =
    normalizedValue >= MIN_RESUME_FONT_SIZE_OFFSET &&
    normalizedValue <= MAX_RESUME_FONT_SIZE_OFFSET
  const matchesStep =
    (normalizedValue - DEFAULT_RESUME_FONT_SIZE_OFFSET) % RESUME_FONT_SIZE_STEP === 0

  if (!isWithinRange || !matchesStep) {
    return DEFAULT_RESUME_FONT_SIZE_OFFSET
  }

  return normalizedValue
}

export function normalizeResumeAppearance(resumeData: Record<string, any> | null | undefined) {
  return {
    templateId: normalizeResumeTemplateId(resumeData?.templateId),
    fontFamily: normalizeResumeFontFamily(resumeData?.fontFamily),
    fontSizeOffset: normalizeResumeFontSizeOffset(resumeData?.fontSizeOffset)
  }
}

import { hasRenderableSectionContent } from '~/utils/resumeNormalization'

export function filledList(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item) => typeof item === 'string' && item.trim().length > 0)
    : []
}

export function hasFilledList(value: unknown) {
  return filledList(value).length > 0
}

export function toDisplayFormat(value?: string) {
  if (!value) {
    return ''
  }

  const [year, month] = value.split('-')
  if (!year || !month) {
    return value
  }

  const date = new Date(Number(year), Number(month) - 1, 1)
  return date.toLocaleString('en-US', {
    month: 'short',
    year: 'numeric'
  })
}

export function formatDates(startDate?: string, endDate?: string, isActivePosition?: boolean) {
  const start = toDisplayFormat(startDate)
  const end = isActivePosition ? 'Present' : toDisplayFormat(endDate) || 'Present'
  return [start, end].filter(Boolean).join(' - ')
}

export function formatUrl(value?: string) {
  if (!value) {
    return ''
  }

  return /^https?:\/\//i.test(value) ? value : `https://${value}`
}

export function formatLinkedinLabel(value?: string) {
  if (!value) {
    return ''
  }

  return value
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '')
}

export function getVisibleSections(resumeData: Record<string, any>) {
  return [...(resumeData?.sections || [])]
    .filter((section) => hasRenderableSectionContent(section))
    .sort((a, b) => a.order - b.order)
}

import sampleCV from '@/assets/SampleCV.json'
import { normalizeResumeAppearance } from '~/utils/resumeAppearance'

const DEFAULT_USER_METADATA = {
  imageUrl: '',
  fullName: '',
  jobTitle: '',
  summary: '',
  email: '',
  phone: '',
  location: '',
  address: '',
  linkedin: '',
  website: ''
}

const DEFAULT_SKILLS = {
  softSkills: [] as string[],
  hardSkills: [] as string[]
}

const DEFAULT_WORK_EXPERIENCE_ENTRY = {
  companyName: '',
  title: '',
  location: '',
  employmentType: '',
  startDate: '',
  endDate: '',
  isActivePosition: false,
  summary: '',
  responsibilities: [] as string[],
  achievements: [] as string[],
  techStack: [] as string[]
}

const DEFAULT_EDUCATION_ENTRY = {
  institutionName: '',
  fieldOfStudy: '',
  location: '',
  startDate: '',
  endDate: '',
  isActivePosition: false,
  summary: '',
  skills: [] as string[]
}

const DEFAULT_CERTIFICATION_ENTRY = {
  title: '',
  organization: '',
  startDate: '',
  endDate: '',
  isActivePosition: false,
  credentialId: '',
  credentialLink: '',
  skills: [] as string[]
}

const DEFAULT_PROJECT_ENTRY = {
  title: '',
  subtitle: '',
  startDate: '',
  endDate: '',
  isActivePosition: false,
  summary: '',
  achievements: [] as string[],
  skills: [] as string[],
  presentationUrl: ''
}

const DEFAULT_CUSTOM_SECTION_ENTRY = {
  name: '',
  subtitle: '',
  content: '',
  isVisible: true,
  order: 0
}

const IGNORED_EMPTY_KEYS = new Set(['order', 'isVisible', 'isCustomSection', 'isActivePosition'])

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value))
}

function normalizeStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
}

function normalizeUserMetadata(content: unknown) {
  return {
    ...DEFAULT_USER_METADATA,
    ...(content && typeof content === 'object' && !Array.isArray(content) ? content : {})
  }
}

function normalizeSkills(content: unknown) {
  if (Array.isArray(content)) {
    return {
      softSkills: [],
      hardSkills: normalizeStringArray(content)
    }
  }

  const source = content && typeof content === 'object' ? content as Record<string, unknown> : {}

  return {
    softSkills: normalizeStringArray(source.softSkills),
    hardSkills: normalizeStringArray(source.hardSkills)
  }
}

function normalizeWorkExperienceEntry(entry: unknown) {
  const source = entry && typeof entry === 'object' ? entry as Record<string, unknown> : {}
  return {
    ...DEFAULT_WORK_EXPERIENCE_ENTRY,
    ...source,
    responsibilities: normalizeStringArray(source.responsibilities),
    achievements: normalizeStringArray(source.achievements),
    techStack: normalizeStringArray(source.techStack)
  }
}

function normalizeEducationEntry(entry: unknown) {
  const source = entry && typeof entry === 'object' ? entry as Record<string, unknown> : {}
  return {
    ...DEFAULT_EDUCATION_ENTRY,
    ...source,
    skills: normalizeStringArray(source.skills)
  }
}

function normalizeCertificationEntry(entry: unknown) {
  const source = entry && typeof entry === 'object' ? entry as Record<string, unknown> : {}
  return {
    ...DEFAULT_CERTIFICATION_ENTRY,
    ...source,
    skills: normalizeStringArray(source.skills)
  }
}

function normalizeProjectEntry(entry: unknown) {
  const source = entry && typeof entry === 'object' ? entry as Record<string, unknown> : {}
  return {
    ...DEFAULT_PROJECT_ENTRY,
    ...source,
    achievements: normalizeStringArray(source.achievements),
    skills: normalizeStringArray(source.skills)
  }
}

function normalizeCustomSectionEntry(entry: unknown, index = 0) {
  const source = entry && typeof entry === 'object' ? entry as Record<string, unknown> : {}
  return {
    ...DEFAULT_CUSTOM_SECTION_ENTRY,
    ...source,
    order: typeof source.order === 'number' ? source.order : index,
    isVisible: typeof source.isVisible === 'boolean' ? source.isVisible : true
  }
}

function createDefaultContent(sectionName: string) {
  switch (sectionName) {
    case 'userMetadata':
      return clone(DEFAULT_USER_METADATA)
    case 'skills':
      return clone(DEFAULT_SKILLS)
    case 'workExperience':
    case 'education':
    case 'certifications':
    case 'projects':
    case 'customSections':
      return []
    default:
      return []
  }
}

function normalizeSectionContent(sectionName: string, content: unknown) {
  switch (sectionName) {
    case 'userMetadata':
      return normalizeUserMetadata(content)
    case 'skills':
      return normalizeSkills(content)
    case 'workExperience':
      return Array.isArray(content) ? content.map(normalizeWorkExperienceEntry) : []
    case 'education':
      return Array.isArray(content) ? content.map(normalizeEducationEntry) : []
    case 'certifications':
      return Array.isArray(content) ? content.map(normalizeCertificationEntry) : []
    case 'projects':
      return Array.isArray(content) ? content.map(normalizeProjectEntry) : []
    case 'customSections':
      return Array.isArray(content)
        ? content.map((entry, index) => normalizeCustomSectionEntry(entry, index))
        : []
    default:
      return content ?? []
  }
}

export function normalizeResumeJson(parsedData: unknown) {
  const safeParsedData =
    parsedData && typeof parsedData === 'object' && !Array.isArray(parsedData)
      ? parsedData as Record<string, any>
      : {}

  const normalizedAppearance = normalizeResumeAppearance(safeParsedData)
  const sampleSections = Array.isArray(sampleCV?.sections) ? sampleCV.sections : []
  const incomingSections = Array.isArray(safeParsedData.sections) ? safeParsedData.sections : []

  const sectionMap = new Map(
    incomingSections
      .filter((section) => section && typeof section === 'object' && typeof section.name === 'string')
      .map((section: any) => [section.name, section])
  )

  const normalizedSections = []

  for (const sampleSection of sampleSections) {
    const existingSection = sectionMap.get(sampleSection.name)
    normalizedSections.push({
      name: sampleSection.name,
      order: sampleSection.order,
      isVisible:
        typeof existingSection?.isVisible === 'boolean'
          ? existingSection.isVisible
          : sampleSection.isVisible,
      content: normalizeSectionContent(
        sampleSection.name,
        existingSection?.content ?? createDefaultContent(sampleSection.name)
      )
    })

    if (existingSection) {
      sectionMap.delete(sampleSection.name)
    }
  }

  for (const section of sectionMap.values()) {
    normalizedSections.push({
      ...section,
      order: typeof section.order === 'number' ? section.order : normalizedSections.length + 1,
      isVisible: typeof section.isVisible === 'boolean' ? section.isVisible : true,
      content: normalizeSectionContent(section.name, section.content)
    })
  }

  return {
    ...safeParsedData,
    ...normalizedAppearance,
    sections: normalizedSections.sort((a, b) => a.order - b.order)
  }
}

function hasMeaningfulValue(value: unknown): boolean {
  if (typeof value === 'string') {
    return value.trim().length > 0
  }

  if (typeof value === 'number') {
    return true
  }

  if (typeof value === 'boolean') {
    return value
  }

  if (Array.isArray(value)) {
    return value.some((item) => hasMeaningfulValue(item))
  }

  if (value && typeof value === 'object') {
    return Object.entries(value).some(([key, entryValue]) => {
      if (IGNORED_EMPTY_KEYS.has(key)) {
        return false
      }

      return hasMeaningfulValue(entryValue)
    })
  }

  return false
}

export function hasRenderableSectionContent(section: Record<string, any> | null | undefined) {
  if (!section || typeof section !== 'object' || !section.isVisible) {
    return false
  }

  return hasMeaningfulValue(section.content)
}

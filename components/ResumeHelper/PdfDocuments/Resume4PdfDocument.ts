import { Document, Link, Page, Text, View } from '@ceereals/vue-pdf'
import { computed, defineComponent, h } from 'vue'

import {
  DEFAULT_RESUME_FONT_FAMILY,
  DEFAULT_RESUME_FONT_SIZE_OFFSET,
  normalizeResumeFontSizeOffset
} from '~/utils/resumeAppearance'
import { hasRenderableSectionContent } from '~/utils/resumeNormalization'
import { resolveResumePdfFontFamily } from '~/utils/resumePdfFonts'

const MM_TO_PT = 72 / 25.4
const PX_TO_PT = 0.75
const BULLET_CHARACTER = '\u2022'

function pxToPt(pxValue: number) {
  return Math.round(pxValue * PX_TO_PT * 100) / 100
}

function filledList(items: unknown) {
  if (!Array.isArray(items)) {
    return []
  }

  return items.filter((item) => {
    if (typeof item === 'string') {
      return item.trim().length > 0
    }

    return Boolean(item)
  })
}

function joinWithBullet(items: unknown) {
  return filledList(items).join(` ${BULLET_CHARACTER} `)
}

function joinWithPipe(items: unknown) {
  return filledList(items).join(' | ')
}

function formatUrl(url?: string) {
  if (!url) {
    return ''
  }

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return `https://${url}`
  }

  return url
}

function formatLinkedinLabel(link?: string) {
  if (!link) {
    return ''
  }

  return link.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '')
}

function headerContactInfo(metadata: Record<string, string> = {}) {
  return [
    metadata.location || metadata.address,
    metadata.email,
    metadata.phone,
    metadata.linkedin && formatLinkedinLabel(metadata.linkedin),
    metadata.website
  ].filter(Boolean)
}

function toDisplayFormat(date?: string) {
  if (!date) {
    return ''
  }

  const [year, month] = date.split('-')
  if (!year || !month) {
    return date
  }

  return `${month}/${year}`
}

function formatDates(startDate?: string, endDate?: string, isActive?: boolean) {
  const start = startDate ? toDisplayFormat(startDate) : ''
  const end = isActive ? 'Present' : endDate ? toDisplayFormat(endDate) : 'Present'
  return [start, end].filter(Boolean).join(' - ')
}

function createStyles(fontFamily: string, fontSizeOffset: number) {
  const offset = normalizeResumeFontSizeOffset(fontSizeOffset)
  const pagePadding = Math.round(14 * MM_TO_PT * 100) / 100
  const bodyFontSize = pxToPt(14 + offset)
  const smallHeadingSize = pxToPt(16 + offset)
  const sectionHeadingSize = pxToPt(20 + offset)
  const nameSize = pxToPt(32 + offset)

  return {
    page: {
      paddingTop: pagePadding,
      paddingRight: pagePadding,
      paddingBottom: pagePadding,
      paddingLeft: pagePadding,
      fontFamily,
      color: '#111827',
      fontSize: bodyFontSize,
      lineHeight: 1.2
    },
    root: {
      display: 'flex',
      flexDirection: 'column'
    },
    fullName: {
      fontFamily,
      fontSize: nameSize,
      fontWeight: 700,
      textAlign: 'left',
      lineHeight: 1.05,
      marginBottom: 4
    },
    jobTitle: {
      fontFamily,
      fontSize: smallHeadingSize,
      color: '#4b5563',
      lineHeight: 1.05,
      marginBottom: 6
    },
    contactInfo: {
      fontFamily,
      fontSize: bodyFontSize,
      color: '#374151',
      lineHeight: 1.15,
      marginBottom: 12
    },
    section: {
      marginTop: 0,
      marginBottom: 8
    },
    sectionTitle: {
      fontFamily,
      fontSize: sectionHeadingSize,
      fontWeight: 700,
      lineHeight: 1.05
    },
    sectionRule: {
      height: 2,
      backgroundColor: '#111827',
      marginTop: 4,
      marginBottom: 8
    },
    justifiedRow: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 0
    },
    itemBlock: {
      marginBottom: 8
    },
    itemTitle: {
      fontFamily,
      fontSize: smallHeadingSize,
      fontWeight: 700,
      flexGrow: 1,
      flexShrink: 1,
      marginRight: 8,
      lineHeight: 1.1
    },
    metaText: {
      fontFamily,
      fontSize: bodyFontSize,
      flexShrink: 0,
      textAlign: 'right',
      lineHeight: 1.1
    },
    bodyText: {
      fontFamily,
      fontSize: bodyFontSize,
      marginBottom: 3,
      lineHeight: 1.25
    },
    bodyTextCompact: {
      fontFamily,
      fontSize: bodyFontSize,
      marginBottom: 1,
      lineHeight: 1.2
    },
    labelText: {
      fontFamily,
      fontSize: bodyFontSize,
      fontWeight: 700,
      lineHeight: 1.15,
      marginBottom: 1
    },
    listBlock: {
      marginBottom: 3
    },
    bulletRow: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 0.5,
      paddingLeft: 6
    },
    bulletSymbol: {
      fontFamily,
      fontSize: bodyFontSize,
      width: 8,
      marginRight: 3,
      lineHeight: 1.15
    },
    bulletText: {
      fontFamily,
      fontSize: bodyFontSize,
      flexGrow: 1,
      lineHeight: 1.15
    },
    linkText: {
      fontFamily,
      fontSize: bodyFontSize,
      color: '#0f83ff',
      textDecoration: 'underline',
      lineHeight: 1.15,
      marginBottom: 2
    }
  }
}

function textNode(style: Record<string, any>, value: string) {
  return h(Text, { style }, () => value)
}

function linkNode(url: string, label: string, textStyle: Record<string, any>) {
  return h(
    Link,
    { src: formatUrl(url) },
    () => [h(Text, { style: textStyle }, () => label)]
  )
}

export default defineComponent({
  name: 'Resume4PdfDocument',
  props: {
    data: {
      type: Object,
      required: true
    },
    title: {
      type: String,
      default: 'Resume'
    },
    selectedFont: {
      type: String,
      default: DEFAULT_RESUME_FONT_FAMILY
    },
    fontSizeOffset: {
      type: Number,
      default: DEFAULT_RESUME_FONT_SIZE_OFFSET
    }
  },
  setup(props) {
    const documentTitle = computed(() => props.title?.trim() || 'Resume')
    const normalizedFontFamily = computed(() => resolveResumePdfFontFamily(props.selectedFont))
    const visibleSections = computed(() =>
      [...((props.data as Record<string, any>)?.sections || [])]
        .filter((section) => hasRenderableSectionContent(section))
        .sort((a, b) => a.order - b.order)
    )
    const styles = computed(() => createStyles(normalizedFontFamily.value, props.fontSizeOffset))

    function renderBulletList(items: unknown) {
      return filledList(items).map((item, index) =>
        h(View, { key: index, style: styles.value.bulletRow }, () => [
          textNode(styles.value.bulletSymbol, BULLET_CHARACTER),
          textNode(styles.value.bulletText, String(item))
        ])
      )
    }

    function renderSection(section: Record<string, any>) {
      if (section.name === 'userMetadata') {
        const children = []
        if (section.content.fullName) {
          children.push(textNode(styles.value.fullName, section.content.fullName))
        }
        if (section.content.jobTitle) {
          children.push(textNode(styles.value.jobTitle, section.content.jobTitle))
        }

        const contact = headerContactInfo(section.content)
        if (contact.length > 0) {
          children.push(textNode(styles.value.contactInfo, contact.join(' | ')))
        }

        if (section.content.summary) {
          children.push(
            h(View, { style: styles.value.section }, () => [
              textNode(styles.value.sectionTitle, 'Summary'),
              h(View, { style: styles.value.sectionRule }),
              textNode(styles.value.bodyText, section.content.summary)
            ])
          )
        }

        return children
      }

      if (section.name === 'skills') {
        const children = [
          textNode(styles.value.sectionTitle, 'Skills'),
          h(View, { style: styles.value.sectionRule })
        ]

        if (filledList(section.content.softSkills).length > 0) {
          children.push(textNode(styles.value.bodyText, `Soft Skills: ${joinWithBullet(section.content.softSkills)}`))
        }
        if (filledList(section.content.hardSkills).length > 0) {
          children.push(textNode(styles.value.bodyText, `Hard Skills: ${joinWithBullet(section.content.hardSkills)}`))
        }

        return [h(View, { style: styles.value.section }, () => children)]
      }

      if (section.name === 'workExperience') {
        return [
          h(View, { style: styles.value.section }, () => [
            textNode(styles.value.sectionTitle, 'Work Experience'),
            h(View, { style: styles.value.sectionRule }),
            ...section.content.map((job: Record<string, any>, index: number) =>
              h(View, { key: `job-${index}`, style: styles.value.itemBlock }, () => {
                const jobChildren = [
                  h(View, { style: styles.value.justifiedRow }, () => [
                    textNode(styles.value.itemTitle, job.companyName || ''),
                    textNode(styles.value.metaText, formatDates(job.startDate, job.endDate, job.isActivePosition))
                  ]),
                  h(View, { style: styles.value.justifiedRow }, () => [
                    textNode(styles.value.bodyTextCompact, joinWithPipe([job.title, job.location]))
                  ])
                ]

                if (job.summary) {
                  jobChildren.push(textNode(styles.value.bodyText, job.summary))
                }
                if (filledList(job.responsibilities).length > 0) {
                  jobChildren.push(
                    h(View, { style: styles.value.listBlock }, () => [
                      textNode(styles.value.labelText, 'Responsibilities:'),
                      ...renderBulletList(job.responsibilities)
                    ])
                  )
                }
                if (filledList(job.achievements).length > 0) {
                  jobChildren.push(
                    h(View, { style: styles.value.listBlock }, () => [
                      textNode(styles.value.labelText, 'Achievements:'),
                      ...renderBulletList(job.achievements)
                    ])
                  )
                }
                if (filledList(job.techStack).length > 0) {
                  jobChildren.push(textNode(styles.value.bodyText, `Tech Stack: ${joinWithBullet(job.techStack)}`))
                }

                return jobChildren
              })
            )
          ])
        ]
      }

      if (section.name === 'education') {
        return [
          h(View, { style: styles.value.section }, () => [
            textNode(styles.value.sectionTitle, 'Education'),
            h(View, { style: styles.value.sectionRule }),
            ...section.content.map((education: Record<string, any>, index: number) =>
              h(View, { key: `education-${index}`, style: styles.value.itemBlock }, () => {
                const educationChildren = [
                  h(View, { style: styles.value.justifiedRow }, () => [
                    textNode(styles.value.itemTitle, education.institutionName || ''),
                    textNode(
                      styles.value.metaText,
                      `${toDisplayFormat(education.startDate)}${education.startDate || education.endDate ? ' - ' : ''}${education.isActivePosition ? 'Present' : toDisplayFormat(education.endDate) || 'Present'}`
                    )
                  ]),
                  textNode(styles.value.bodyTextCompact, joinWithPipe([education.fieldOfStudy, education.location]))
                ]

                if (education.summary) {
                  educationChildren.push(textNode(styles.value.bodyText, education.summary))
                }
                if (filledList(education.skills).length > 0) {
                  educationChildren.push(textNode(styles.value.bodyText, `Relevant Skills: ${joinWithBullet(education.skills)}`))
                }

                return educationChildren
              })
            )
          ])
        ]
      }

      if (section.name === 'certifications') {
        return [
          h(View, { style: styles.value.section }, () => [
            textNode(styles.value.sectionTitle, 'Certifications'),
            h(View, { style: styles.value.sectionRule }),
            ...section.content.map((certification: Record<string, any>, index: number) =>
              h(View, { key: `certification-${index}`, style: styles.value.itemBlock }, () => {
                const certificationChildren = [
                  h(View, { style: styles.value.justifiedRow }, () => [
                    textNode(styles.value.itemTitle, certification.title || ''),
                    textNode(styles.value.metaText, formatDates(certification.startDate, certification.endDate, certification.isActivePosition))
                  ])
                ]

                if (certification.organization) {
                  certificationChildren.push(textNode(styles.value.bodyTextCompact, certification.organization))
                }
                if (certification.credentialLink) {
                  certificationChildren.push(linkNode(certification.credentialLink, 'View credential', styles.value.linkText))
                }

                return certificationChildren
              })
            )
          ])
        ]
      }

      if (section.name === 'projects') {
        return [
          h(View, { style: styles.value.section }, () => [
            textNode(styles.value.sectionTitle, 'Projects'),
            h(View, { style: styles.value.sectionRule }),
            ...section.content.map((project: Record<string, any>, index: number) =>
              h(View, { key: `project-${index}`, style: styles.value.itemBlock }, () => {
                const projectChildren = [
                  h(View, { style: styles.value.justifiedRow }, () => [
                    textNode(styles.value.itemTitle, project.title || ''),
                    textNode(styles.value.metaText, formatDates(project.startDate, project.endDate, project.isActivePosition))
                  ])
                ]

                if (project.subtitle) {
                  projectChildren.push(textNode(styles.value.bodyTextCompact, project.subtitle))
                }
                if (project.summary) {
                  projectChildren.push(textNode(styles.value.bodyText, project.summary))
                }
                if (filledList(project.achievements).length > 0) {
                  projectChildren.push(
                    h(View, { style: styles.value.listBlock }, () => [
                      textNode(styles.value.labelText, 'Achievements:'),
                      ...renderBulletList(project.achievements)
                    ])
                  )
                }
                if (filledList(project.skills).length > 0) {
                  projectChildren.push(textNode(styles.value.bodyText, `Skills: ${joinWithBullet(project.skills)}`))
                }
                if (project.presentationUrl) {
                  projectChildren.push(linkNode(project.presentationUrl, project.presentationUrl, styles.value.linkText))
                }

                return projectChildren
              })
            )
          ])
        ]
      }

      if (section.name === 'customSections') {
        return [
          h(View, { style: styles.value.section }, () =>
            section.content.map((customSection: Record<string, any>, index: number) =>
              h(View, { key: `custom-section-${index}`, style: styles.value.itemBlock }, () => [
                textNode(styles.value.sectionTitle, customSection.name || ''),
                h(View, { style: styles.value.sectionRule }),
                ...(customSection.subtitle ? [textNode(styles.value.bodyTextCompact, customSection.subtitle)] : []),
                ...(customSection.content ? [textNode(styles.value.bodyText, customSection.content)] : [])
              ])
            )
          )
        ]
      }

      return []
    }

    return () =>
      h(
        Document,
        {
          title: documentTitle.value,
          author: 'NAAW',
          creator: 'NAAW',
          producer: 'NAAW',
          language: 'en'
        },
        () => [
          h(Page, { size: 'A4', style: styles.value.page }, () => [
            h(View, { style: styles.value.root }, () =>
              visibleSections.value.flatMap((section) => renderSection(section))
            )
          ])
        ]
      )
  }
})

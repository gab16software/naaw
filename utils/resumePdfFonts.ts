import { normalizeResumeFontFamily } from '~/utils/resumeAppearance'

const PDF_FONT_FAMILY_MAP: Record<string, string> = {
  'Open Sans': 'Helvetica',
  Inter: 'Helvetica',
  Roboto: 'Helvetica',
  Lora: 'Times-Roman'
}

export function resolveResumePdfFontFamily(fontFamily: string) {
  const normalizedFontFamily = normalizeResumeFontFamily(fontFamily)
  return PDF_FONT_FAMILY_MAP[normalizedFontFamily] || 'Helvetica'
}

export function registerResumePdfFonts() {
  return
}

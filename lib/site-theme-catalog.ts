export const SITE_THEME_KEYS = {
  fontAr: 'theme_font_ar',
  fontEn: 'theme_font_en',
  background: 'theme_background',
} as const

export const ARABIC_FONTS = [
  {
    id: 'ibm-plex',
    labelAr: 'IBM Plex Sans Arabic',
    labelEn: 'IBM Plex Sans Arabic',
    family: "'IBM Plex Sans Arabic', 'SF Arabic', Tahoma, sans-serif",
    google: 'IBM+Plex+Sans+Arabic:wght@300;400;500;600;700',
  },
  {
    id: 'cairo',
    labelAr: 'Cairo',
    labelEn: 'Cairo',
    family: "'Cairo', 'SF Arabic', Tahoma, sans-serif",
    google: 'Cairo:wght@400;500;600;700',
  },
  {
    id: 'tajawal',
    labelAr: 'Tajawal',
    labelEn: 'Tajawal',
    family: "'Tajawal', 'SF Arabic', Tahoma, sans-serif",
    google: 'Tajawal:wght@300;400;500;700',
  },
  {
    id: 'noto-sans',
    labelAr: 'Noto Sans Arabic',
    labelEn: 'Noto Sans Arabic',
    family: "'Noto Sans Arabic', 'SF Arabic', Tahoma, sans-serif",
    google: 'Noto+Sans+Arabic:wght@300;400;500;600;700',
  },
  {
    id: 'almarai',
    labelAr: 'Almarai',
    labelEn: 'Almarai',
    family: "'Almarai', 'SF Arabic', Tahoma, sans-serif",
    google: 'Almarai:wght@300;400;700;800',
  },
  {
    id: 'readex',
    labelAr: 'Readex Pro',
    labelEn: 'Readex Pro',
    family: "'Readex Pro', 'SF Arabic', Tahoma, sans-serif",
    google: 'Readex+Pro:wght@300;400;500;600;700',
  },
] as const

export const ENGLISH_FONTS = [
  {
    id: 'inter',
    labelAr: 'Inter',
    labelEn: 'Inter',
    family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    google: 'Inter:wght@400;500;600;700;800',
  },
  {
    id: 'ibm-plex',
    labelAr: 'IBM Plex Sans',
    labelEn: 'IBM Plex Sans',
    family: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    google: 'IBM+Plex+Sans:wght@400;500;600;700',
  },
  {
    id: 'poppins',
    labelAr: 'Poppins',
    labelEn: 'Poppins',
    family: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    google: 'Poppins:wght@400;500;600;700',
  },
  {
    id: 'nunito',
    labelAr: 'Nunito Sans',
    labelEn: 'Nunito Sans',
    family: "'Nunito Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    google: 'Nunito+Sans:wght@400;500;600;700;800',
  },
  {
    id: 'source-sans',
    labelAr: 'Source Sans 3',
    labelEn: 'Source Sans 3',
    family: "'Source Sans 3', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    google: 'Source+Sans+3:wght@400;500;600;700',
  },
  {
    id: 'dm-sans',
    labelAr: 'DM Sans',
    labelEn: 'DM Sans',
    family: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    google: 'DM+Sans:wght@400;500;600;700',
  },
] as const

export type ArabicFontId = (typeof ARABIC_FONTS)[number]['id']
export type EnglishFontId = (typeof ENGLISH_FONTS)[number]['id']

export type SiteTheme = {
  fontAr: ArabicFontId
  fontEn: EnglishFontId
  background: string
}

export const DEFAULT_SITE_THEME: SiteTheme = {
  fontAr: 'cairo',
  fontEn: 'inter',
  background: '#f7f1e7',
}

const HEX_RE = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/

export function arabicFontFamily(id: ArabicFontId): string {
  return ARABIC_FONTS.find((f) => f.id === id)?.family ?? ARABIC_FONTS[0].family
}

export function englishFontFamily(id: EnglishFontId): string {
  return ENGLISH_FONTS.find((f) => f.id === id)?.family ?? ENGLISH_FONTS[0].family
}

export function isArabicFontId(value: string): value is ArabicFontId {
  return ARABIC_FONTS.some((f) => f.id === value)
}

export function isEnglishFontId(value: string): value is EnglishFontId {
  return ENGLISH_FONTS.some((f) => f.id === value)
}

export function normalizeHexColor(value: string, fallback = DEFAULT_SITE_THEME.background): string {
  const raw = value.trim()
  if (!HEX_RE.test(raw)) return fallback
  if (raw.length === 4) {
    const [, r, g, b] = raw
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase()
  }
  return raw.toLowerCase()
}

/** CSS custom properties applied on <html> for storefront theme. */
export function siteThemeCssVars(theme: SiteTheme): Record<string, string> {
  return {
    '--font-plex-ar': arabicFontFamily(theme.fontAr),
    '--font-plex-en': englishFontFamily(theme.fontEn),
    '--brand-cream': theme.background,
    '--paper-deep': theme.background,
    '--background': theme.background,
  }
}

function googleCssHref(families: string[]): string {
  const unique = [...new Set(families.filter(Boolean))]
  const query = unique.map((f) => `family=${f}`).join('&')
  return `https://fonts.googleapis.com/css2?${query}&display=swap`
}

/** Active theme fonts only — keep the storefront payload small. */
export function googleFontsThemeHref(theme: SiteTheme): string {
  const ar = ARABIC_FONTS.find((f) => f.id === theme.fontAr)?.google ?? ARABIC_FONTS[0].google
  const en = ENGLISH_FONTS.find((f) => f.id === theme.fontEn)?.google ?? ENGLISH_FONTS[0].google
  return googleCssHref([ar, en])
}

/** Full catalog for admin settings preview only. */
export function googleFontsCatalogHref(): string {
  return googleCssHref([
    ...ARABIC_FONTS.map((f) => f.google),
    ...ENGLISH_FONTS.map((f) => f.google),
  ])
}

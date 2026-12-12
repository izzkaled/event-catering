import { cache } from 'react'
import { inArray } from 'drizzle-orm'
import { unstable_cache } from 'next/cache'
import { db } from '@/lib/db'
import { siteSettings } from '@/lib/db/schema'
import {
  DEFAULT_SITE_THEME,
  SITE_THEME_KEYS,
  isArabicFontId,
  isEnglishFontId,
  normalizeHexColor,
  type SiteTheme,
} from '@/lib/site-theme-catalog'

export * from '@/lib/site-theme-catalog'

function parseTheme(rows: { key: string; value: string }[]): SiteTheme {
  const map = new Map(rows.map((r) => [r.key, r.value]))
  const fontArRaw = map.get(SITE_THEME_KEYS.fontAr) || DEFAULT_SITE_THEME.fontAr
  const fontEnRaw = map.get(SITE_THEME_KEYS.fontEn) || DEFAULT_SITE_THEME.fontEn
  const bgRaw = map.get(SITE_THEME_KEYS.background) || DEFAULT_SITE_THEME.background

  return {
    fontAr: isArabicFontId(fontArRaw) ? fontArRaw : DEFAULT_SITE_THEME.fontAr,
    fontEn: isEnglishFontId(fontEnRaw) ? fontEnRaw : DEFAULT_SITE_THEME.fontEn,
    background: normalizeHexColor(bgRaw),
  }
}

export async function getSiteThemeFresh(): Promise<SiteTheme> {
  try {
    const rows = await db
      .select({ key: siteSettings.key, value: siteSettings.value })
      .from(siteSettings)
      .where(
        inArray(siteSettings.key, [
          SITE_THEME_KEYS.fontAr,
          SITE_THEME_KEYS.fontEn,
          SITE_THEME_KEYS.background,
        ]),
      )
    return parseTheme(rows)
  } catch (error) {
    console.error('fetchSiteTheme:', error)
    return DEFAULT_SITE_THEME
  }
}

const getSiteThemeCached = unstable_cache(getSiteThemeFresh, ['site-theme'], {
  tags: ['site-theme'],
  revalidate: 300,
})

/** Request-deduped + cross-request cached theme read. */
export const getSiteTheme = cache(getSiteThemeCached)

export async function saveSiteTheme(partial: Partial<SiteTheme>): Promise<SiteTheme> {
  const current = await getSiteThemeFresh()
  const next: SiteTheme = {
    fontAr:
      partial.fontAr && isArabicFontId(partial.fontAr) ? partial.fontAr : current.fontAr,
    fontEn:
      partial.fontEn && isEnglishFontId(partial.fontEn) ? partial.fontEn : current.fontEn,
    background:
      partial.background !== undefined
        ? normalizeHexColor(partial.background, current.background)
        : current.background,
  }

  const entries: { key: string; value: string }[] = [
    { key: SITE_THEME_KEYS.fontAr, value: next.fontAr },
    { key: SITE_THEME_KEYS.fontEn, value: next.fontEn },
    { key: SITE_THEME_KEYS.background, value: next.background },
  ]

  for (const entry of entries) {
    await db
      .insert(siteSettings)
      .values({ key: entry.key, value: entry.value, updated_at: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value: entry.value, updated_at: new Date() },
      })
  }

  return next
}

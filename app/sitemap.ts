import type { MetadataRoute } from 'next'
import { FALLBACK_PACKAGES } from '@/lib/packages/fallback'
import { SITE_URL } from '@/lib/seo'

/** Cache sitemap so crawlers rarely hit a cold DB path (avoids intermittent 500s). */
export const revalidate = 3600

function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function packageEntry(
  slug: string | null | undefined,
  nameEn: string,
  updatedAt?: Date | string | null,
): MetadataRoute.Sitemap[number] | null {
  const safe = (slug || slugify(nameEn) || '').trim()
  if (!safe) return null
  return {
    url: `${SITE_URL}/packages/${safe}`,
    // Only a real edit date: Google ignores lastmod once it stops being believable.
    ...(updatedAt ? { lastModified: new Date(updatedAt) } : {}),
    changeFrequency: 'weekly',
    priority: 0.8,
  }
}

function fallbackPackageEntries(): MetadataRoute.Sitemap {
  return FALLBACK_PACKAGES.map((pkg) => packageEntry(pkg.slug, pkg.name_en)).filter(
    (entry): entry is MetadataRoute.Sitemap[number] => entry !== null,
  )
}

async function loadPackageEntries(): Promise<MetadataRoute.Sitemap> {
  const fallback = () => fallbackPackageEntries()

  try {
    const timedOut = new Promise<'timeout'>((resolve) => {
      setTimeout(() => resolve('timeout'), 2500)
    })

    const load = (async () => {
      const { getPublishedPackagesWithSections } = await import('@/lib/packages/queries')
      return getPublishedPackagesWithSections()
    })()

    const result = await Promise.race([load, timedOut])
    if (result === 'timeout' || !Array.isArray(result) || result.length === 0) {
      return fallback()
    }

    const entries = result
      .map((pkg) => packageEntry(pkg.slug, pkg.name_en, pkg.updated_at))
      .filter((entry): entry is MetadataRoute.Sitemap[number] => entry !== null)

    const companies = [...new Set(result.map((pkg) => pkg.supplier_slug).filter(Boolean))]
    const companyEntries: MetadataRoute.Sitemap = companies.map((slug) => ({
      url: `${SITE_URL}/packages/company/${slug}`,
      changeFrequency: 'weekly',
      priority: 0.85,
    }))

    return entries.length ? [...companyEntries, ...entries] : fallback()
  } catch {
    return fallback()
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Public marketing URLs only — auth pages add crawl noise without ranking value
  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/packages`, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${SITE_URL}/experience/find`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/faq`, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/terms`, changeFrequency: 'yearly', priority: 0.4 },
  ]

  try {
    const packageEntries = await loadPackageEntries()
    return [...staticEntries, ...packageEntries]
  } catch {
    // Absolute last resort — static URLs must always succeed for Google
    return [...staticEntries, ...fallbackPackageEntries()]
  }
}

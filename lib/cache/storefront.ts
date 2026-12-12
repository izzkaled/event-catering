import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache'
import {
  getActiveCategories,
  getExperiencePackages,
  getExperiencePackageBySlug,
  getPublishedPackagesBySupplierSlug,
  getPublishedPackagesWithSections,
  getStorefrontSupplierBySlug,
  getStorefrontSuppliers,
} from '@/lib/packages/storefront'

/** Shared CDN / ISR window for public catalog pages (seconds). */
export const STOREFRONT_REVALIDATE_SECONDS = 60

/** Longer window for mostly-static marketing pages. */
export const MARKETING_REVALIDATE_SECONDS = 300

export const PACKAGES_CACHE_TAG = 'packages'
export const CATEGORIES_CACHE_TAG = 'package-categories'

export const getPublishedPackagesCached = unstable_cache(
  async () => getPublishedPackagesWithSections(),
  ['storefront-published-packages-v4'],
  { revalidate: STOREFRONT_REVALIDATE_SECONDS, tags: [PACKAGES_CACHE_TAG] },
)

export const getStorefrontSuppliersCached = unstable_cache(
  async () => getStorefrontSuppliers(),
  ['storefront-suppliers-v4'],
  { revalidate: STOREFRONT_REVALIDATE_SECONDS, tags: [PACKAGES_CACHE_TAG] },
)

/**
 * Prefer the shared list cache, then a direct slug query.
 * Never cache a null miss on its own — that poisoned company pages after cold starts.
 */
export async function getStorefrontSupplierBySlugCached(slug: string) {
  const normalized = slug.trim().toLowerCase()
  const list = await getStorefrontSuppliersCached()
  const fromList = list.find((s) => s.slug === normalized)
  if (fromList) return fromList
  return getStorefrontSupplierBySlug(normalized)
}

export async function getPublishedPackagesBySupplierSlugCached(slug: string) {
  const normalized = slug.trim().toLowerCase()
  const list = await getPublishedPackagesCached()
  const filtered = list.filter((pkg) => pkg.supplier_slug === normalized)
  if (filtered.length) return filtered
  return getPublishedPackagesBySupplierSlug(normalized)
}

export const getExperiencePackagesCached = unstable_cache(
  async () => getExperiencePackages(),
  ['storefront-experience-packages-v3'],
  { revalidate: STOREFRONT_REVALIDATE_SECONDS, tags: [PACKAGES_CACHE_TAG] },
)

export const getActiveCategoriesCached = unstable_cache(
  async () => getActiveCategories(),
  ['storefront-active-categories'],
  { revalidate: STOREFRONT_REVALIDATE_SECONDS, tags: [CATEGORIES_CACHE_TAG, PACKAGES_CACHE_TAG] },
)

export async function getPublishedPackageBySlugCached(slug: string) {
  const list = await getExperiencePackagesCached()
  const cached = list.find((pkg) => pkg.slug === slug)
  if (cached) return cached
  return getExperiencePackageBySlug(slug)
}

/** Bust Next.js ISR + tagged data caches after admin catalog edits. */
export function revalidateStorefront(opts?: { slug?: string | null }) {
  revalidateTag(PACKAGES_CACHE_TAG, 'max')
  revalidateTag(CATEGORIES_CACHE_TAG, 'max')
  revalidatePath('/')
  revalidatePath('/packages')
  revalidatePath('/packages/company', 'layout')
  revalidatePath('/experience/find')
  revalidatePath('/faq')
  if (opts?.slug) {
    revalidateTag(`package:${opts.slug}`, 'max')
    revalidatePath(`/packages/${opts.slug}`)
    revalidatePath(`/packages/${opts.slug}/preview`)
  } else {
    revalidatePath('/packages', 'layout')
  }
}

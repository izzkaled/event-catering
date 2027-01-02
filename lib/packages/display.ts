import { DEFAULT_PACKAGE_COVER } from '@/lib/packages/cover'
import { calculateExperiencePrice, includedGuests } from '@/lib/experience/pricing'
import type { ExperiencePackage } from '@/lib/experience/types'

type Lang = 'ar' | 'en'

/** Guest counts offered as one-tap filters across the storefront. */
export const GUEST_CHOICES = [25, 50, 75, 100, 150, 200] as const

/**
 * Plain-language occasion groups. Suppliers tag packages with many overlapping slugs
 * (meeting / meetings / corporate …); customers only need these three.
 */
export const OCCASION_GROUPS = [
  {
    id: 'work',
    ar: 'اجتماع أو عمل',
    en: 'Meeting or work',
    types: ['corporate', 'meeting', 'meetings', 'government', 'conference'],
  },
  {
    id: 'private',
    ar: 'مناسبة خاصة',
    en: 'Private occasion',
    types: ['private', 'celebration', 'wedding', 'occasions', 'other'],
  },
  {
    id: 'opening',
    ar: 'افتتاح أو فعالية',
    en: 'Opening or event',
    types: ['openings', 'opening', 'events', 'reception', 'large'],
  },
] as const

export type OccasionGroupId = (typeof OCCASION_GROUPS)[number]['id']

export function parseOccasionGroup(value: string | null | undefined): OccasionGroupId | null {
  return OCCASION_GROUPS.find((g) => g.id === value)?.id ?? null
}

export function parseGuests(value: string | null | undefined): number | null {
  const n = Number(value)
  return Number.isInteger(n) && n >= 1 && n <= 5000 ? n : null
}

export function matchesOccasionGroup(
  pkg: Pick<ExperiencePackage, 'occasion_types'>,
  group: OccasionGroupId | null,
) {
  if (!group) return true
  const types = OCCASION_GROUPS.find((g) => g.id === group)?.types as readonly string[] | undefined
  return Boolean(types && pkg.occasion_types.some((t) => types.includes(t)))
}

export function fitsGuests(
  pkg: Pick<ExperiencePackage, 'min_guests' | 'max_guests'>,
  guests: number | null,
) {
  return guests == null || (guests >= pkg.min_guests && guests <= pkg.max_guests)
}

/** Package price for a guest count; without one, the listed price and the count it covers. */
export function priceForGuests(pkg: ExperiencePackage, guests: number | null) {
  const covered = includedGuests(pkg)
  const count = guests ?? covered
  return {
    guests: count,
    /** The listed price is the same for every count up to this one. */
    upTo: guests == null && pkg.pricing_model === 'fixed' && pkg.min_guests < covered,
    total: calculateExperiencePrice({ pkg, guests: count, selectedServiceIds: [] }).estimatedTotal,
  }
}

/** Arabic counted noun: 5 ضيوف / 25 ضيفًا / 100 ضيف. */
function guestNounAr(n: number) {
  const r = n % 100
  if (r >= 3 && r <= 10) return 'ضيوف'
  if (r >= 11 && r <= 99) return 'ضيفًا'
  return 'ضيف'
}

export function guestsText(n: number, lang: Lang) {
  return lang === 'ar' ? `${n} ${guestNounAr(n)}` : `${n} ${n === 1 ? 'guest' : 'guests'}`
}

/** "السعر حتى 30 ضيفًا" for one price across a range, otherwise "السعر لـ 50 ضيفًا". */
export function priceCoverageText(price: { guests: number; upTo: boolean }, lang: Lang) {
  const guests = guestsText(price.guests, lang)
  if (lang === 'ar') return price.upTo ? `السعر حتى ${guests}` : `السعر لـ ${guests}`
  return price.upTo ? `for up to ${guests}` : `for ${guests}`
}

/** RLM after Latin codes: "الجوهرة A1 — 20 إلى 30" otherwise renders with 20 and A1 swapped. */
export function packageName(pkg: Pick<ExperiencePackage, 'name_ar' | 'name_en'>, lang: Lang) {
  return lang === 'ar' ? pkg.name_ar.replace(/([A-Za-z][A-Za-z0-9]*)/g, '$1\u200F') : pkg.name_en
}

export function guestRangeText(min: number, max: number, lang: Lang) {
  if (min === max) return guestsText(max, lang)
  return lang === 'ar'
    ? `من ${min} إلى ${max} ${guestNounAr(max)}`
    : `${min} to ${max} guests`
}

/** Supplier price lists were uploaded as gallery photos; they are unreadable when cropped. */
export function isPriceSheet(src: string) {
  return /\/suppliers\/aljawhara\/(package-[a-z]|buffet)\.jpg$/i.test(src)
}

export function packagePhotos(pkg: Pick<ExperiencePackage, 'gallery'>) {
  return [...new Set((pkg.gallery || []).filter((src) => src && !isPriceSheet(src)))]
}

/** Stock scenes have a 640px copy; cards never show them wider than about 360px. */
export function cardImage(src: string) {
  return src.replace(/^(\/images\/brand\/story\/[a-z]+)\.webp$/, '$1-640.webp')
}

/** Own cover first, then a real photo of the food, then a scene that suits the occasion. */
export function packageImage(
  pkg: Pick<ExperiencePackage, 'cover_image' | 'gallery' | 'occasion_types' | 'max_guests'>,
) {
  if (pkg.cover_image && pkg.cover_image !== DEFAULT_PACKAGE_COVER) return pkg.cover_image
  const photo = packagePhotos(pkg).find((src) => src !== DEFAULT_PACKAGE_COVER)
  if (photo) return photo
  if (!matchesOccasionGroup(pkg, 'work')) return '/images/brand/story/individuals.webp'
  return pkg.max_guests >= 100
    ? '/images/brand/story/government.webp'
    : '/images/brand/story/business.webp'
}

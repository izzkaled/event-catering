import { getServiceById } from '@/lib/experience/catalog'
import type { CatalogService, ExperiencePackage, PriceBreakdown, VenueType } from '@/lib/experience/types'

/** Largest guest count that can be ordered online for a package (shared with the builder UI). */
export function maxOrderGuests(pkg: Pick<ExperiencePackage, 'max_guests'>): number {
  return Math.max(pkg.max_guests, 500)
}

/**
 * Guests the listed price covers. A fixed price covers the package's whole range
 * ("20 to 30 people" is one price up to 30); other packages cover their base count.
 */
export function includedGuests(
  pkg: Pick<ExperiencePackage, 'pricing_model' | 'visits_per_week' | 'max_guests'>,
): number {
  return pkg.pricing_model === 'fixed'
    ? Math.max(pkg.visits_per_week, pkg.max_guests)
    : pkg.visits_per_week
}

/** Line total for one service given guest count. */
export function serviceLineTotal(
  service: Pick<CatalogService, 'price_omr' | 'pricing_model'>,
  guests: number,
): number {
  const unit = Number(service.price_omr) || 0
  if (service.pricing_model === 'per_guest') {
    return Math.round(unit * Math.max(1, guests) * 100) / 100
  }
  return Math.round(unit * 100) / 100
}

export function formatServicePriceLabel(
  service: Pick<CatalogService, 'price_omr' | 'pricing_model'>,
  guests: number,
  lang: 'ar' | 'en',
): string {
  const unit = Number(service.price_omr) || 0
  if (service.pricing_model === 'per_guest') {
    const total = serviceLineTotal(service, guests)
    return lang === 'ar'
      ? `${unit} ر.ع / ضيف · ${Math.round(total)} ر.ع لـ ${guests}`
      : `${unit} OMR / guest · ${Math.round(total)} OMR for ${guests}`
  }
  return formatOmr(unit, lang)
}

/** Added to the order by type of place (OMR). */
export const LOCATION_FEES: Record<VenueType, number> = { indoor: 0, venue: 25, outdoor: 40 }

export function calculateExperiencePrice(input: {
  pkg: ExperiencePackage
  guests: number
  selectedServiceIds: string[]
  venueType?: VenueType | null
  /** Prefer live catalog (DB); falls back to static catalog lookup */
  servicesCatalog?: CatalogService[]
}): PriceBreakdown {
  const { pkg, guests, selectedServiceIds, venueType, servicesCatalog } = input
  // Exact, so the total matches the per-guest rate shown to the customer.
  const guestsExtra =
    Math.round(Math.max(0, guests - includedGuests(pkg)) * pkg.per_guest_omr * 100) / 100

  let services = 0
  let setup = 0
  let staff = 0

  const resolve = (id: string): CatalogService | undefined =>
    servicesCatalog?.find((s) => s.id === id) || getServiceById(id)

  for (const id of selectedServiceIds) {
    if (pkg.included_service_ids.includes(id)) continue
    if (!(pkg.addon_service_ids || []).includes(id)) continue
    const service = resolve(id)
    if (!service) continue
    const line = serviceLineTotal(service, guests)
    if (service.category === 'setup') setup += line
    else if (service.category === 'staff') staff += line
    else services += line
  }

  const location = venueType ? LOCATION_FEES[venueType] : 0
  const packageBase = pkg.base_price
  const estimatedTotal =
    Math.round((packageBase + guestsExtra + services + setup + staff + location) * 100) / 100

  return {
    packageBase,
    guestsExtra,
    services,
    setup,
    staff,
    location,
    estimatedTotal,
  }
}

export function formatOmr(amount: number, lang: 'ar' | 'en' = 'ar') {
  // Show the exact amount charged (332.5, not 333).
  const value = Number((Number(amount) || 0).toFixed(2))
  return lang === 'ar' ? `${value} ر.ع` : `${value} OMR`
}

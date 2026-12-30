import type { BudgetBand, OccasionType } from '@/lib/experience/types'

export const BUDGET_BANDS: { id: BudgetBand; ar: string; en: string; min: number; max: number }[] = [
  { id: 'under_100', ar: 'أقل من 100 ر.ع', en: 'Under 100 OMR', min: 0, max: 99 },
  { id: '100_250', ar: '100–250 ر.ع', en: '100–250 OMR', min: 100, max: 250 },
  { id: '250_500', ar: '250–500 ر.ع', en: '250–500 OMR', min: 250, max: 500 },
  { id: '500_1000', ar: '500–1,000 ر.ع', en: '500–1,000 OMR', min: 500, max: 1000 },
  { id: '1000_plus', ar: '1,000+ ر.ع', en: '1,000+ OMR', min: 1000, max: 999999 },
]

export const OCCASION_OPTIONS: { id: OccasionType; ar: string; en: string }[] = [
  { id: 'wedding', ar: 'زفاف', en: 'Wedding' },
  { id: 'corporate', ar: 'فعالية شركات', en: 'Corporate Event' },
  { id: 'government', ar: 'فعالية حكومية', en: 'Government Event' },
  { id: 'private', ar: 'تجمّع خاص', en: 'Private Gathering' },
  { id: 'meeting', ar: 'اجتماع', en: 'Meeting' },
  { id: 'celebration', ar: 'احتفال', en: 'Celebration' },
  { id: 'other', ar: 'أخرى', en: 'Other' },
]

export function budgetMax(band: BudgetBand | null) {
  if (!band) return null
  return BUDGET_BANDS.find((b) => b.id === band)?.max ?? null
}

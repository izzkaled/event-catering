'use client'

import { useCallback, useMemo, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { FlowSteps } from '@/components/packages/flow-steps'
import { PackageCard } from '@/components/packages/package-card'
import { PackageCompare } from '@/components/packages/package-compare'
import { SearchParamsListener } from '@/components/packages/search-params-listener'
import { IconWhatsApp } from '@/components/brand-icons'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'
import {
  GUEST_CHOICES,
  OCCASION_GROUPS,
  fitsGuests,
  matchesOccasionGroup,
  parseGuests,
  parseOccasionGroup,
  priceForGuests,
  type OccasionGroupId,
} from '@/lib/packages/display'
import type { ExperiencePackage } from '@/lib/experience/types'
import { whatsappHref } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 9

type Filters = {
  guests: number | null
  occasion: OccasionGroupId | null
  company: string | null
}

const NO_FILTERS: Filters = { guests: null, occasion: null, company: null }

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'min-h-11 rounded-xl border px-2 text-[0.8rem] font-semibold leading-tight transition active:scale-[0.98] sm:px-4 sm:text-sm',
        active
          ? 'border-brand-palm bg-brand-palm text-brand-cream'
          : 'border-[var(--line)] bg-white text-[var(--ink-soft)] hover:border-brand-palm/40',
      )}
    >
      {children}
    </button>
  )
}

function FilterRow({ label, cols, children }: { label: string; cols: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-sm font-semibold text-[var(--ink)]">{label}</p>
      <div className={cn('grid gap-1.5 sm:flex sm:flex-wrap sm:gap-2', cols)}>{children}</div>
    </div>
  )
}

export type CatalogCompany = {
  slug: string
  name_ar: string
  name_en: string
  description_ar?: string | null
  description_en?: string | null
  logo_url?: string | null
}

export function PackagesCatalog({
  packages,
  company,
}: {
  packages: ExperiencePackage[]
  /** When set, the catalog is scoped to one hospitality company. */
  company?: CatalogCompany
}) {
  const { lang } = useLanguage()
  const isAr = lang === 'ar'
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [expanded, setExpanded] = useState(false)
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [showCompare, setShowCompare] = useState(false)

  const companies = useMemo(() => {
    const map = new Map<string, { slug: string; ar: string; en: string }>()
    for (const p of packages) {
      if (p.supplier_slug && !map.has(p.supplier_slug)) {
        map.set(p.supplier_slug, {
          slug: p.supplier_slug,
          ar: p.supplier_name_ar || p.supplier_slug,
          en: p.supplier_name_en || p.supplier_slug,
        })
      }
    }
    return [...map.values()]
  }, [packages])

  const readParams = useCallback((params: URLSearchParams) => {
    setFilters({
      guests: parseGuests(params.get('guests')),
      occasion: parseOccasionGroup(params.get('occasion')),
      company: params.get('company'),
    })
  }, [])

  /** Filters live in the URL so Back and shared links keep them. */
  const apply = (patch: Partial<Filters>) => {
    const next = { ...filters, ...patch }
    setFilters(next)
    const params = new URLSearchParams()
    if (next.guests) params.set('guests', String(next.guests))
    if (next.occasion) params.set('occasion', next.occasion)
    if (next.company) params.set('company', next.company)
    const query = params.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`)
  }

  const filtered = useMemo(
    () =>
      packages
        .filter(
          (p) =>
            fitsGuests(p, filters.guests) &&
            matchesOccasionGroup(p, filters.occasion) &&
            (!filters.company || p.supplier_slug === filters.company),
        )
        .sort((a, b) => priceForGuests(a, filters.guests).total - priceForGuests(b, filters.guests).total),
    [packages, filters],
  )

  const hasFilters = Boolean(filters.guests || filters.occasion || filters.company)
  const comparePackages = packages.filter((p) => compareIds.includes(p.id))

  const toggleCompare = (id: string) =>
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 3 ? prev : [...prev, id],
    )

  const companyName = company ? (isAr ? company.name_ar : company.name_en) : null
  const companyDescription = company ? (isAr ? company.description_ar : company.description_en) : null
  const helpHref = whatsappHref(
    isAr ? 'مرحبًا، أحتاج مساعدة في اختيار باقة ضيافة.' : 'Hello, I need help choosing a catering package.',
  )

  if (!packages.length) {
    return (
      <div className="site-container py-20 text-center">
        <h1 className="font-ios text-3xl font-semibold">
          {isAr ? 'لا توجد باقات متاحة الآن' : 'No packages available right now'}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {isAr ? 'أرسل لنا مناسبتك وعدد الضيوف وسنساعدك.' : 'Send us your occasion and guest count and we will help.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button render={<a href={helpHref} target="_blank" rel="noopener noreferrer" />} nativeButton={false}>
            <IconWhatsApp className="size-5" />
            {isAr ? 'اسألنا على واتساب' : 'Ask on WhatsApp'}
          </Button>
          {company ? (
            <Button render={<Link href="/packages" />} nativeButton={false} variant="outline">
              {isAr ? 'كل الباقات' : 'All packages'}
            </Button>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className="flow-stage pb-16">
      <SearchParamsListener onChange={readParams} />
      <div className="site-container space-y-5 py-4 sm:space-y-6 sm:py-8">
        <FlowSteps current="packages" />

        <header className="flex items-start gap-4">
          {company?.logo_url ? (
            <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-black">
              <Image src={company.logo_url} alt="" fill className="object-contain" sizes="64px" />
            </span>
          ) : null}
          <div className="min-w-0">
            <h1 className="font-ios text-2xl font-semibold tracking-tight sm:text-3xl">
              {companyName
                ? isAr
                  ? `باقات ${companyName}`
                  : `${companyName} packages`
                : isAr
                  ? 'باقات الضيافة وأسعارها'
                  : 'Catering packages & prices'}
            </h1>
            <p className="mt-1.5 max-w-2xl leading-relaxed text-[var(--ink-soft)]">
              {companyDescription ||
                (isAr
                  ? 'اختر عدد ضيوفك لتشاهد ما يناسبك. إرسال الطلب مجاني، والدفع بعد تأكيد السعر النهائي.'
                  : 'Choose your guest count to see what fits. Sending a request is free; you pay after we confirm the final price.')}
            </p>
            {company ? (
              <Link
                href="/packages"
                className="mt-2 inline-block font-semibold text-brand-palm underline underline-offset-4"
              >
                {isAr ? 'شاهد باقات كل الشركات' : 'See packages from all companies'}
              </Link>
            ) : null}
          </div>
        </header>

        <section
          aria-label={isAr ? 'تصفية الباقات' : 'Filter packages'}
          className="space-y-3.5 rounded-2xl border border-[var(--line)] bg-secondary/25 p-3 sm:p-5"
        >
          <FilterRow label={isAr ? 'كم ضيفًا تقريبًا؟' : 'About how many guests?'} cols="grid-cols-6">
            {GUEST_CHOICES.map((n) => (
              <Chip
                key={n}
                active={filters.guests === n}
                onClick={() => apply({ guests: filters.guests === n ? null : n })}
              >
                {n}
              </Chip>
            ))}
          </FilterRow>
          <FilterRow label={isAr ? 'نوع المناسبة' : 'Occasion'} cols="grid-cols-3">
            {OCCASION_GROUPS.map((g) => (
              <Chip
                key={g.id}
                active={filters.occasion === g.id}
                onClick={() => apply({ occasion: filters.occasion === g.id ? null : g.id })}
              >
                {g[lang]}
              </Chip>
            ))}
          </FilterRow>
          {!company && companies.length > 1 ? (
            <FilterRow label={isAr ? 'شركة الضيافة' : 'Catering company'} cols="grid-cols-2">
              {companies.map((c) => (
                <Chip
                  key={c.slug}
                  active={filters.company === c.slug}
                  onClick={() => apply({ company: filters.company === c.slug ? null : c.slug })}
                >
                  {c[lang]}
                </Chip>
              ))}
            </FilterRow>
          ) : null}
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2" aria-live="polite">
            <p className="font-semibold">
              {isAr
                ? `عدد الباقات: ${filtered.length}`
                : `${filtered.length} package${filtered.length === 1 ? '' : 's'}`}
              <span className="ms-2 text-sm font-normal text-[var(--ink-muted)]">
                {isAr ? 'مرتبة من الأقل سعرًا' : 'lowest price first'}
              </span>
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={() => apply(NO_FILTERS)}
                className="min-h-11 font-semibold text-brand-palm underline underline-offset-4"
              >
                {isAr ? 'إلغاء التصفية' : 'Clear filters'}
              </button>
            ) : null}
          </div>

          {filtered.length ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((pkg, index) => (
                  // Hidden rather than omitted so every package link stays crawlable.
                  <div key={pkg.id} className={cn('grid', !expanded && index >= PAGE_SIZE && 'hidden')}>
                    <PackageCard
                      pkg={pkg}
                      index={index}
                      guests={filters.guests}
                      priority={index < 1}
                      selected={compareIds.includes(pkg.id)}
                      onToggleCompare={toggleCompare}
                      compareDisabled={compareIds.length >= 3}
                    />
                  </div>
                ))}
              </div>
              {!expanded && filtered.length > PAGE_SIZE ? (
                <div className="flex justify-center">
                  <Button type="button" variant="outline" onClick={() => setExpanded(true)} className="w-full sm:w-auto">
                    {isAr
                      ? `عرض باقي الباقات (${filtered.length - PAGE_SIZE})`
                      : `Show the other ${filtered.length - PAGE_SIZE}`}
                  </Button>
                </div>
              ) : null}
            </>
          ) : (
            <div className="rounded-2xl border border-[var(--line)] bg-white px-5 py-10 text-center">
              <p className="font-ios text-lg font-semibold">
                {isAr ? 'لا توجد باقة جاهزة بهذه الاختيارات' : 'No ready package matches these choices'}
              </p>
              <p className="mt-1.5 text-[var(--ink-soft)]">
                {isAr
                  ? 'غيّر عدد الضيوف أو المناسبة، أو أرسل لنا طلبك ونرتبه لك.'
                  : 'Change the guest count or occasion, or send us what you need.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Button type="button" onClick={() => apply(NO_FILTERS)}>
                  {isAr ? 'شاهد كل الباقات' : 'See all packages'}
                </Button>
                <Button
                  render={<a href={helpHref} target="_blank" rel="noopener noreferrer" />}
                  nativeButton={false}
                  variant="outline"
                >
                  <IconWhatsApp className="size-5" />
                  {isAr ? 'اسألنا على واتساب' : 'Ask on WhatsApp'}
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>

      {compareIds.length >= 2 && (
        <div className="fixed inset-x-0 bottom-24 z-40 flex justify-center px-4 md:bottom-6">
          <Button type="button" onClick={() => setShowCompare(true)} className="rounded-full px-6 shadow-lg">
            {isAr ? `قارن الباقات (${compareIds.length})` : `Compare packages (${compareIds.length})`}
          </Button>
        </div>
      )}

      {showCompare && (
        <PackageCompare packages={comparePackages} guests={filters.guests} onClose={() => setShowCompare(false)} />
      )}
    </div>
  )
}

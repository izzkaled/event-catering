'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Users } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'
import type { ExperiencePackage } from '@/lib/experience/types'
import { formatOmr } from '@/lib/experience/pricing'
import { guestRangeText, guestsText, packageImage, packageName, priceForGuests } from '@/lib/packages/display'

type Props = {
  pkg: ExperiencePackage
  index?: number
  /** Guest count the visitor chose; the card then shows the price for that count. */
  guests?: number | null
  selected?: boolean
  onToggleCompare?: (id: string) => void
  compareDisabled?: boolean
  priority?: boolean
}

export function PackageCard({
  pkg,
  index = 0,
  guests = null,
  selected,
  onToggleCompare,
  compareDisabled,
  priority = false,
}: Props) {
  const { lang } = useLanguage()
  const isAr = lang === 'ar'
  const name = packageName(pkg, lang)
  const desc = isAr ? pkg.description_ar : pkg.description_en
  const supplier = isAr ? pkg.supplier_name_ar : pkg.supplier_name_en
  const price = priceForGuests(pkg, guests)
  const href = `/packages/${pkg.slug}${guests ? `?guests=${guests}` : ''}`

  return (
    <article
      id={`package-${pkg.slug}`}
      style={{ ['--flow-i' as string]: Math.min(index, 8) }}
      className={cn(
        'flow-strip group flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white',
        selected && 'border-brand-sand ring-1 ring-brand-sand/50',
      )}
    >
      <Link href={href} className="flex flex-1 sm:flex-col">
        <div className="relative w-28 shrink-0 overflow-hidden sm:h-40 sm:w-full">
          <Image
            src={packageImage(pkg)}
            alt=""
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 112px, 360px"
            priority={priority}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1 p-3.5 pb-3 sm:gap-1.5 sm:p-4 sm:pb-3">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--ink-muted)]">
            {supplier}
            {pkg.is_popular ? (
              <span className="rounded-full bg-brand-sand/30 px-2 py-0.5 text-xs font-semibold text-[var(--ink)]">
                {isAr ? 'الأكثر اختيارًا' : 'Most popular'}
              </span>
            ) : null}
          </p>
          <h3 className="font-ios text-base font-semibold leading-snug text-[var(--ink)] sm:text-lg group-hover:text-brand-palm">
            {name}
          </h3>
          <p className="line-clamp-2 text-[0.95rem] leading-relaxed text-[var(--ink-soft)]">{desc}</p>
          <p className="flex items-center gap-1.5 text-sm text-[var(--ink-soft)]">
            <Users className="size-4 shrink-0 text-brand-palm" strokeWidth={2} aria-hidden />
            {guestRangeText(pkg.min_guests, pkg.max_guests, lang)}
          </p>
          <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1 sm:pt-2">
            <span className="font-ios text-2xl font-semibold text-brand-palm">
              {formatOmr(price.total, lang)}
            </span>
            <span className="text-sm text-[var(--ink-muted)]">
              {isAr ? `السعر لـ ${guestsText(price.guests, lang)}` : `for ${guestsText(price.guests, lang)}`}
            </span>
          </p>
        </div>
      </Link>

      <div className="flex items-center gap-2 px-3.5 pb-3.5 pt-3 sm:px-4 sm:pb-4 sm:pt-0">
        <Link
          href={href}
          className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-brand-palm px-4 font-semibold text-brand-cream transition hover:bg-brand-palm/90 active:scale-[0.98]"
        >
          {isAr ? 'التفاصيل والطلب' : 'Details & order'}
        </Link>
        {onToggleCompare ? (
          <button
            type="button"
            disabled={!selected && compareDisabled}
            onClick={() => onToggleCompare(pkg.id)}
            aria-pressed={Boolean(selected)}
            className={cn(
              'h-11 shrink-0 rounded-xl border px-4 text-sm font-semibold transition',
              selected
                ? 'border-brand-sand bg-brand-sand/25 text-brand-palm'
                : 'border-[var(--line)] text-[var(--ink-soft)] hover:border-brand-palm/40',
              !selected && compareDisabled && 'opacity-40',
            )}
          >
            {selected ? (isAr ? 'مختارة' : 'Selected') : isAr ? 'قارن' : 'Compare'}
          </button>
        ) : null}
      </div>
    </article>
  )
}

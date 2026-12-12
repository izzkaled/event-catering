'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Check, Users } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'
import type { ExperiencePackage } from '@/lib/experience/types'
import { formatOmr } from '@/lib/experience/pricing'
import { DEFAULT_PACKAGE_COVER } from '@/lib/packages/cover'

type Props = {
  pkg: ExperiencePackage
  index?: number
  selected?: boolean
  onToggleCompare?: (id: string) => void
  compareDisabled?: boolean
  priority?: boolean
}

export function PackageCard({ pkg, index = 0, selected, onToggleCompare, compareDisabled, priority = false }: Props) {
  const { lang } = useLanguage()
  const isAr = lang === 'ar'
  const name = isAr ? pkg.name_ar : pkg.name_en
  const highlight = pkg.is_popular
    ? isAr
      ? 'الأكثر اختيارًا'
      : 'Most popular'
    : pkg.is_recommended
      ? isAr
        ? 'موصى بها'
        : 'Recommended'
      : null

  return (
    <article
      id={`package-${pkg.slug}`}
      style={{ ['--flow-i' as string]: Math.min(index, 8) }}
      className={cn(
        'flow-strip group relative rounded-xl border border-[var(--line)] bg-white',
        'shadow-[0_10px_28px_-24px_rgba(31,26,23,0.35)]',
        'hover:border-brand-palm/25 hover:shadow-[0_16px_36px_-24px_rgba(74,35,74,0.35)]',
        selected && 'border-brand-sand/50 ring-1 ring-brand-sand/30',
      )}
    >
      <div className="flex min-h-[5.5rem] items-stretch sm:min-h-[6.25rem]">
        <Link
          href={`/packages/${pkg.slug}`}
          className="relative w-[5.75rem] shrink-0 overflow-hidden sm:w-28 md:w-32"
        >
          <Image
            src={pkg.cover_image || DEFAULT_PACKAGE_COVER}
            alt={name}
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
            sizes="128px"
            priority={priority}
          />
          <div className="absolute inset-0 bg-gradient-to-e from-transparent to-black/10" />
          {pkg.supplier_logo_url && /logo|logo-mark|logo-full/i.test(pkg.supplier_logo_url) ? (
            <span className="absolute bottom-1.5 start-1.5 z-[2] size-7 overflow-hidden rounded-full border border-white/80 bg-black shadow-sm sm:size-8">
              <Image
                src={pkg.supplier_logo_url}
                alt={isAr ? pkg.supplier_name_ar || '' : pkg.supplier_name_en || ''}
                fill
                className="object-contain"
                sizes="32px"
              />
            </span>
          ) : null}
        </Link>

        <div className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {highlight ? (
                <span className="rounded-full bg-brand-sand/20 px-2 py-0.5 font-ios text-[0.62rem] font-semibold text-[#8a6a3a]">
                  {highlight}
                </span>
              ) : null}
              <p className="font-ios text-[0.62rem] font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                {pkg.category}
              </p>
            </div>

            <Link href={`/packages/${pkg.slug}`} className="mt-0.5 block min-h-8">
              <h3 className="font-ios text-[0.95rem] font-semibold leading-snug tracking-tight text-balance text-[var(--ink)] transition group-hover:text-brand-palm sm:text-base">
                {name}
              </h3>
            </Link>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.72rem] text-[var(--ink-muted)] sm:text-xs">
              <span className="font-ios text-sm font-semibold text-brand-palm sm:text-[0.95rem]">
                {formatOmr(pkg.base_price, lang)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="size-3.5 opacity-70" strokeWidth={2} />
                {pkg.min_guests}–{pkg.max_guests}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center">
            {onToggleCompare ? (
              <button
                type="button"
                disabled={!selected && compareDisabled}
                onClick={() => onToggleCompare(pkg.id)}
                aria-pressed={selected}
                aria-label={
                  selected
                    ? isAr
                      ? 'إزالة من المقارنة'
                      : 'Remove from compare'
                    : isAr
                      ? 'أضف للمقارنة'
                      : 'Add to compare'
                }
                className={cn(
                  'flex size-10 items-center justify-center rounded-full border transition sm:size-8',
                  selected
                    ? 'border-[#c8962e] bg-[#c8962e] text-[#2a122a]'
                    : 'border-[var(--line)] bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:border-brand-palm/30 hover:text-brand-palm',
                  !selected && compareDisabled && 'opacity-40',
                )}
              >
                <Check className="size-3.5" strokeWidth={2.5} />
              </button>
            ) : null}

            <Link
              href={`/experience?package=${pkg.slug}`}
              className="inline-flex h-10 items-center justify-center rounded-full bg-brand-palm px-3 font-ios text-xs font-semibold text-brand-cream transition duration-300 hover:scale-[1.03] hover:bg-[#3a1a3a] active:scale-[0.98] sm:h-9 sm:px-3.5 sm:text-sm"
            >
              {isAr ? 'خصّص' : 'Customize'}
            </Link>
            <Link
              href={`/packages/${pkg.slug}`}
              className="hidden h-9 items-center justify-center rounded-full border border-[var(--line)] px-3 text-sm font-semibold text-brand-palm transition duration-300 hover:bg-[var(--paper-deep)] hover:shadow-sm active:scale-[0.98] sm:inline-flex"
            >
              {isAr ? 'التفاصيل' : 'Details'}
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

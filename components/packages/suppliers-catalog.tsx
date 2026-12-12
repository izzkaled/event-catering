'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Buildings } from '@phosphor-icons/react'
import { FlowSteps } from '@/components/packages/flow-steps'
import { useLanguage } from '@/components/language-provider'
import type { StorefrontSupplier } from '@/lib/packages/types'
import { cn } from '@/lib/utils'

export function SuppliersCatalog({ suppliers }: { suppliers: StorefrontSupplier[] }) {
  const { lang } = useLanguage()
  const isAr = lang === 'ar'
  const Arrow = isAr ? ArrowLeft : ArrowRight

  if (!suppliers.length) {
    return (
      <div className="site-container py-20 text-center">
        <h1 className="font-ios text-3xl font-semibold">
          {isAr ? 'لا توجد شركات مشاركة حاليًا' : 'No partner companies yet'}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {isAr
            ? 'عندما تنضم شركات الضيافة ستظهر هنا مع باقاتها.'
            : 'When hospitality partners join, they will appear here with their packages.'}
        </p>
      </div>
    )
  }

  return (
    <div className="flow-stage pb-24 sm:pb-16">
      <div className="site-container space-y-5 py-3.5 sm:space-y-6 sm:py-6 md:py-7">
        <header className="space-y-4">
          <FlowSteps current="companies" />
          <div className="pkg-enter max-w-2xl" style={{ ['--pkg-i' as string]: 1 }}>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-brand-palm/80">
              {isAr ? 'الخطوة 1' : 'Step 1'}
            </p>
            <h1 className="mt-1.5 font-ios text-[1.55rem] font-semibold leading-snug tracking-tight text-[var(--ink)] sm:text-3xl">
              {isAr ? 'اختر شركة الضيافة' : 'Choose a hospitality company'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-[0.95rem]">
              {isAr
                ? 'بعد اختيار الشركة ستظهر باقاتها، ثم التفاصيل والتخصيص.'
                : 'After picking a company you’ll see its packages, then details and customization.'}
            </p>
          </div>
        </header>

        <ul className="flex flex-col gap-2.5 sm:gap-3">
          {suppliers.map((supplier, index) => {
            const name = isAr ? supplier.name_ar : supplier.name_en
            const description = isAr ? supplier.description_ar : supplier.description_en
            const logoThumb = Boolean(supplier.logo_url?.includes('/logo'))
            const image = logoThumb
              ? supplier.logo_url!
              : supplier.cover_image || supplier.logo_url || '/images/brand/packages-geo.svg'
            const packageLabel = isAr
              ? `${supplier.package_count} باقة`
              : `${supplier.package_count} package${supplier.package_count === 1 ? '' : 's'}`
            const showLogo =
              Boolean(supplier.logo_url && /logo|logo-mark|logo-full/i.test(supplier.logo_url)) &&
              supplier.logo_url !== supplier.cover_image

            return (
              <li key={supplier.id}>
                <Link
                  href={`/packages/company/${supplier.slug}`}
                  style={{ ['--flow-i' as string]: Math.min(index, 6) }}
                  className={cn(
                    'flow-strip group flex min-h-[5.75rem] rounded-xl border border-[var(--line)] bg-white',
                    'shadow-[0_10px_28px_-24px_rgba(31,26,23,0.4)]',
                    'hover:border-brand-palm/25 hover:shadow-[0_16px_36px_-24px_rgba(74,35,74,0.35)]',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-palm/40',
                    'active:scale-[0.995]',
                  )}
                >
                  <div
                    className={cn(
                      'relative w-[5.75rem] shrink-0 overflow-hidden sm:w-28 md:w-32',
                      logoThumb && 'bg-black',
                    )}
                  >
                    <Image
                      src={image}
                      alt={name}
                      fill
                      sizes="128px"
                      className={cn(
                        'transition duration-500 group-hover:scale-[1.04]',
                        logoThumb ? 'object-contain p-1' : 'object-cover',
                      )}
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 sm:px-4 sm:py-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {showLogo ? (
                          <span className="relative size-7 overflow-hidden rounded-full border border-[var(--line)] bg-black">
                            <Image
                              src={supplier.logo_url!}
                              alt=""
                              fill
                              className="object-contain"
                              sizes="28px"
                            />
                          </span>
                        ) : (
                          <Buildings weight="duotone" className="size-4 text-brand-palm" />
                        )}
                        <h2 className="truncate font-ios text-[0.98rem] font-semibold tracking-tight text-[var(--ink)] group-hover:text-brand-palm sm:text-base">
                          {name}
                        </h2>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[var(--ink-muted)]">
                        {packageLabel}
                      </p>
                      {description ? (
                        <p className="mt-1 line-clamp-1 text-sm text-[var(--ink-soft)] sm:line-clamp-2">
                          {description}
                        </p>
                      ) : null}
                    </div>

                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--paper-deep)] text-brand-palm transition duration-200 group-hover:border-brand-palm/30 group-hover:bg-brand-palm group-hover:text-brand-cream">
                      <Arrow weight="bold" className="size-4" />
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { Check } from '@phosphor-icons/react'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'

export type FlowStepId = 'companies' | 'packages' | 'detail' | 'customize'

const STEPS: { id: FlowStepId; ar: string; en: string }[] = [
  { id: 'companies', ar: 'الشركة', en: 'Company' },
  { id: 'packages', ar: 'الباقة', en: 'Package' },
  { id: 'detail', ar: 'التفاصيل', en: 'Details' },
  { id: 'customize', ar: 'التخصيص', en: 'Customize' },
]

export function FlowSteps({
  current,
  companyHref,
  packageHref,
}: {
  current: FlowStepId
  companyHref?: string | null
  packageHref?: string | null
}) {
  const { lang } = useLanguage()
  const isAr = lang === 'ar'
  const currentIndex = STEPS.findIndex((s) => s.id === current)

  return (
    <nav
      aria-label={isAr ? 'مسار الطلب' : 'Booking path'}
      className="flow-steps relative w-full min-w-0 sm:flex-1"
    >
      <ol className="relative z-[1] flex items-center justify-between gap-1 sm:rounded-2xl sm:border sm:border-[var(--line)] sm:bg-white/85 sm:px-3 sm:py-2.5 sm:shadow-[0_10px_28px_-24px_rgba(31,26,23,0.35)]">
        {STEPS.map((step, index) => {
          const done = index < currentIndex
          const active = index === currentIndex
          const label = isAr ? step.ar : step.en
          const href =
            step.id === 'companies'
              ? '/packages'
              : step.id === 'packages' && companyHref
                ? companyHref
                : step.id === 'detail' && packageHref
                  ? packageHref
                  : null
          const clickable = Boolean(href && (done || active))

          const inner = (
            <span
              style={{ ['--flow-step-i' as string]: index }}
              className={cn(
                'flow-step-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm',
                active && 'flow-step-pill--active bg-brand-palm text-brand-cream shadow-[0_8px_18px_-12px_rgba(74,35,74,0.7)]',
                done && 'flow-step-pill--done bg-[#f4e6c8] text-brand-palm ring-1 ring-brand-sand/35',
                !active && !done && 'bg-white text-[var(--ink-muted)] ring-1 ring-[var(--line)] sm:bg-[var(--brand-cream)]',
              )}
            >
              <span
                className={cn(
                  'flex size-5 items-center justify-center rounded-full text-[0.65rem] font-bold tabular-nums transition-colors duration-150 sm:size-6 sm:text-[0.7rem]',
                  active
                    ? 'bg-brand-cream/20 text-brand-cream'
                    : done
                      ? 'bg-brand-palm text-brand-cream'
                      : 'bg-white text-[var(--ink-muted)] ring-1 ring-[var(--line)]',
                )}
              >
                {done ? <Check weight="bold" className="size-2.5 sm:size-3" /> : index + 1}
              </span>
              <span className="whitespace-nowrap">{label}</span>
            </span>
          )

          return (
            <li key={step.id} className="flex min-w-0 items-center sm:flex-1 sm:last:flex-none">
              {clickable && href ? (
                <Link
                  href={href}
                  className="rounded-full outline-none transition-opacity duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-palm/40"
                  aria-current={active ? 'step' : undefined}
                >
                  {inner}
                </Link>
              ) : (
                <span aria-current={active ? 'step' : undefined}>{inner}</span>
              )}
              {index < STEPS.length - 1 ? (
                <span
                  aria-hidden
                  className={cn(
                    'mx-2 hidden h-[2px] min-w-4 flex-1 rounded-full sm:block',
                    index < currentIndex
                      ? 'bg-brand-palm/55'
                      : 'bg-[color-mix(in_srgb,var(--ink)_12%,transparent)]',
                  )}
                />
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

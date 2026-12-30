'use client'

import Link from 'next/link'
import { Check } from '@phosphor-icons/react'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'

export type FlowStepId = 'packages' | 'detail' | 'request'

const STEPS: { id: FlowStepId; ar: string; en: string }[] = [
  { id: 'packages', ar: 'اختر الباقة', en: 'Pick a package' },
  { id: 'detail', ar: 'راجع التفاصيل', en: 'Check details' },
  { id: 'request', ar: 'أرسل الطلب', en: 'Send request' },
]

export function FlowSteps({
  current,
  packageHref,
}: {
  current: FlowStepId
  packageHref?: string | null
}) {
  const { lang } = useLanguage()
  const currentIndex = STEPS.findIndex((s) => s.id === current)

  return (
    <nav aria-label={lang === 'ar' ? 'خطوات الطلب' : 'Order steps'} className="w-full min-w-0">
      <ol className="flex items-center gap-1.5 sm:gap-3">
        {STEPS.map((step, index) => {
          const done = index < currentIndex
          const active = index === currentIndex
          const href = !done ? null : step.id === 'packages' ? '/packages' : packageHref
          const inner = (
            <>
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  active || done
                    ? 'bg-brand-palm text-brand-cream'
                    : 'bg-white text-[var(--ink-muted)] ring-1 ring-[var(--line)]',
                )}
              >
                {done ? <Check weight="bold" className="size-3" /> : index + 1}
              </span>
              <span className="leading-tight sm:whitespace-nowrap">{step[lang]}</span>
            </>
          )
          const className = cn(
            'flex min-w-0 items-center gap-1.5 text-[0.8rem] font-semibold sm:text-sm',
            active ? 'text-brand-palm' : 'text-[var(--ink-muted)]',
          )
          return (
            <li key={step.id} className="flex min-w-0 items-center gap-1.5 last:flex-none sm:flex-1 sm:gap-3">
              {href ? (
                <Link href={href} className={cn(className, 'hover:text-brand-palm')}>
                  {inner}
                </Link>
              ) : (
                <span className={className} aria-current={active ? 'step' : undefined}>
                  {inner}
                </span>
              )}
              {index < STEPS.length - 1 ? (
                <span aria-hidden className="h-px w-2 bg-[var(--line)] sm:w-auto sm:flex-1" />
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

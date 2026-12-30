'use client'

import { CreditCard, Package, Send, type LucideIcon } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

const steps: {
  icon: LucideIcon
  titleKey: 'how.1.title' | 'how.2.title' | 'how.3.title'
  descKey: 'how.1.desc' | 'how.2.desc' | 'how.3.desc'
}[] = [
  { icon: Package, titleKey: 'how.1.title', descKey: 'how.1.desc' },
  { icon: Send, titleKey: 'how.2.title', descKey: 'how.2.desc' },
  { icon: CreditCard, titleKey: 'how.3.title', descKey: 'how.3.desc' },
]

export function HowItWorks() {
  const { t } = useLanguage()

  return (
    <section id="how" className="scroll-mt-24 py-10 sm:py-14">
      <div className="site-container">
        <h2 className="font-ios text-2xl font-semibold tracking-tight sm:text-3xl">{t('how.title')}</h2>
        <p className="mt-1.5 text-muted-foreground">{t('how.subtitle')}</p>

        <ol className="mt-6 grid gap-3 md:grid-cols-3 md:gap-5">
          {steps.map((step, i) => {
            const Icon = step.icon
            return (
              <li
                key={step.titleKey}
                className="flex gap-4 rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-palm font-ios text-lg font-semibold text-brand-cream">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="flex items-center gap-2 font-ios text-lg font-semibold text-brand-palm">
                    {t(step.titleKey)}
                    <Icon className="size-4 opacity-60" strokeWidth={2} aria-hidden />
                  </h3>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-[var(--ink-soft)]">
                    {t(step.descKey)}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

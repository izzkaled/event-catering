'use client'

import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'
import { HeroStage } from '@/components/home/hero-stage'
import { formatOmr } from '@/lib/experience/pricing'
import { cn } from '@/lib/utils'

export type HeroFacts = { packageCount: number; fromPrice: number }

export function Hero({ facts }: { facts?: HeroFacts | null }) {
  const { t, dir, lang } = useLanguage()
  const isRtl = dir === 'rtl'
  const Chevron = isRtl ? ChevronLeft : ChevronRight

  return (
    <section className="relative flex min-h-[min(82svh,46rem)] flex-col justify-end overflow-x-hidden bg-[#1c0c1c]">
      <HeroStage alt={t('hero.imageAlt')} />

      <div
        className={cn(
          'pointer-events-none absolute inset-0 z-[2]',
          isRtl
            ? 'bg-[linear-gradient(270deg,rgba(28,12,28,0.92)_0%,rgba(28,12,28,0.82)_38%,rgba(42,18,42,0.35)_62%,transparent_84%)]'
            : 'bg-[linear-gradient(90deg,rgba(28,12,28,0.92)_0%,rgba(28,12,28,0.82)_38%,rgba(42,18,42,0.35)_62%,transparent_84%)]',
        )}
      />
      {/* Phones: text sits over the whole photo, so darken all of it */}
      <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#1c0c1c]/90 via-[#1c0c1c]/70 to-[#1c0c1c]/35 lg:hidden" />

      <div className="site-container relative z-[3] flex min-h-[min(82svh,46rem)] items-end pb-10 pt-16 sm:pb-16 sm:pt-24 lg:items-center lg:py-20">
        <div className="w-full max-w-xl space-y-5 text-start sm:space-y-6">
          <p className="animate-[fade-up_0.7s_ease-out_both] font-ios text-sm font-semibold text-[#e6cb95] sm:text-base">
            {t('hero.eyebrow')}
          </p>

          <h1
            className={cn(
              'animate-[fade-up_0.75s_ease-out_0.04s_both] text-balance font-ios text-[2.05rem] font-semibold leading-[1.2]',
              'text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.35)]',
              'sm:text-[2.7rem] lg:text-[3.15rem]',
              lang === 'ar' ? 'tracking-normal' : 'tracking-[-0.025em]',
            )}
          >
            {t('hero.title')}
          </h1>

          <p className="animate-[fade-up_0.75s_ease-out_0.08s_both] max-w-lg text-[0.98rem] leading-relaxed text-white/92 sm:text-[1.05rem]">
            {t('hero.desc')}
          </p>

          <div className="flex animate-[fade-up_0.75s_ease-out_0.12s_both] flex-col gap-3 sm:flex-row sm:items-center sm:justify-start">
            <Button
              render={<Link href="/packages" />}
              nativeButton={false}
              size="lg"
              className="w-full gap-2 bg-brand-sand text-[var(--ink)] shadow-sm hover:bg-brand-sand/90 sm:w-auto"
            >
              {t('hero.cta')}
              <Chevron className="size-[1.125rem]" strokeWidth={1.75} />
            </Button>
            <Button
              render={<Link href="/experience/find" />}
              nativeButton={false}
              size="lg"
              variant="outline"
              className="w-full border-white/40 bg-transparent text-white hover:bg-white/10 sm:w-auto"
            >
              {t('hero.ctaSecondary')}
            </Button>
          </div>

          {facts ? (
            <p className="text-sm font-medium text-white/85">
              {lang === 'ar'
                ? `${facts.packageCount} باقة متاحة الآن · الأسعار تبدأ من ${formatOmr(facts.fromPrice, lang)}`
                : `${facts.packageCount} packages available · prices from ${formatOmr(facts.fromPrice, lang)}`}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}

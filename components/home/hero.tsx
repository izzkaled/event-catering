'use client'

import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'
import { HeroStage } from '@/components/home/hero-stage'
import { cn } from '@/lib/utils'

export function Hero() {
  const { t, dir, lang } = useLanguage()
  const isRtl = dir === 'rtl'
  const Chevron = isRtl ? ChevronLeft : ChevronRight

  return (
    <section className="relative flex min-h-[min(100svh,52rem)] flex-col justify-end overflow-x-hidden bg-[#1c0c1c]">
      <HeroStage alt={t('hero.imageAlt')} />

      <div
        className={cn(
          'pointer-events-none absolute inset-0 z-[2]',
          isRtl
            ? 'bg-[linear-gradient(270deg,rgba(28,12,28,0.78)_0%,rgba(42,18,42,0.52)_34%,rgba(42,18,42,0.16)_62%,transparent_84%)]'
            : 'bg-[linear-gradient(90deg,rgba(28,12,28,0.78)_0%,rgba(42,18,42,0.52)_34%,rgba(42,18,42,0.16)_62%,transparent_84%)]',
        )}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-28 bg-gradient-to-t from-[#1c0c1c]/55 to-transparent" />

      <div className="site-container relative z-[3] flex min-h-[min(100svh,52rem)] items-end pb-24 pt-28 sm:pb-20 sm:pt-32 lg:items-center lg:pb-28 lg:pt-28">
        <div className="w-full max-w-xl space-y-6 text-start ps-[4.75rem] sm:space-y-7 lg:ps-0">
          <p className="animate-[fade-up_0.7s_ease-out_both] font-ios text-[0.72rem] font-medium uppercase tracking-[0.28em] text-[#c9a86c] sm:text-xs">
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

          <p className="animate-[fade-up_0.75s_ease-out_0.08s_both] max-w-lg text-[0.98rem] leading-relaxed text-white/88 sm:text-[1.05rem]">
            {t('hero.desc')}
          </p>

          <div className="flex animate-[fade-up_0.75s_ease-out_0.12s_both] flex-col gap-3 max-md:mb-16 sm:flex-row sm:items-center sm:justify-start">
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
        </div>
      </div>
    </section>
  )
}

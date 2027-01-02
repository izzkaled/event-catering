'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/components/language-provider'
import { OCCASION_GROUPS, type OccasionGroupId } from '@/lib/packages/display'

const DETAILS: Record<OccasionGroupId, { image: string; ar: string; en: string }> = {
  work: {
    image: '/images/brand/story/business-640.webp',
    ar: 'اجتماعات الشركات والجهات الحكومية والتدريب.',
    en: 'Company and government meetings, and training days.',
  },
  private: {
    image: '/images/brand/story/individuals-640.webp',
    ar: 'تجمع عائلي، تخرج، استقبال ضيوف أو احتفال.',
    en: 'Family gatherings, graduations, receptions and parties.',
  },
  opening: {
    image: '/images/brand/story/government-640.webp',
    ar: 'افتتاح مكتب أو محل، حفل استقبال أو فعالية.',
    en: 'Office or shop openings, receptions and events.',
  },
}

export function OccasionsSection() {
  const { t, lang } = useLanguage()

  return (
    <section id="occasions" className="scroll-mt-24 border-t border-border py-10 sm:py-14">
      <div className="site-container">
        <h2 className="font-ios text-2xl font-semibold tracking-tight sm:text-3xl">{t('occasions.title')}</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3 md:gap-5">
          {OCCASION_GROUPS.map((group) => (
            <Link
              key={group.id}
              href={`/packages?occasion=${group.id}`}
              className="group flex overflow-hidden rounded-2xl border border-[var(--line)] bg-white transition hover:border-brand-palm/40 active:scale-[0.99] md:flex-col"
            >
              <span className="relative w-28 shrink-0 md:h-40 md:w-full">
                <Image
                  src={DETAILS[group.id].image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 112px, 360px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0 p-4">
                <span className="block font-ios text-lg font-semibold text-brand-palm">{group[lang]}</span>
                <span className="mt-1 block text-sm leading-relaxed text-[var(--ink-soft)]">
                  {DETAILS[group.id][lang]}
                </span>
                <span className="mt-2 block text-sm font-semibold text-brand-palm underline-offset-4 group-hover:underline">
                  {lang === 'ar' ? 'شاهد الباقات' : 'See packages'}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

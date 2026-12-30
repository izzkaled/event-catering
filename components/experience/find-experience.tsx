'use client'

import { useMemo, useRef, useState } from 'react'
import { IconWhatsApp } from '@/components/brand-icons'
import { PackageCard } from '@/components/packages/package-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useLanguage } from '@/components/language-provider'
import { BUDGET_BANDS, budgetMax } from '@/lib/experience/filters'
import type { BudgetBand, ExperiencePackage } from '@/lib/experience/types'
import {
  GUEST_CHOICES,
  OCCASION_GROUPS,
  fitsGuests,
  matchesOccasionGroup,
  priceForGuests,
  type OccasionGroupId,
} from '@/lib/packages/display'
import { whatsappHref } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

const choiceClass = (active: boolean) =>
  cn(
    'min-h-12 rounded-xl border px-4 py-2 text-start font-semibold transition active:scale-[0.99]',
    active
      ? 'border-brand-palm bg-brand-palm text-brand-cream'
      : 'border-[var(--line)] bg-white hover:border-brand-palm/40',
  )

export function FindExperience({ experiencePackages }: { experiencePackages: ExperiencePackage[] }) {
  const { lang } = useLanguage()
  const isAr = lang === 'ar'
  const [occasion, setOccasion] = useState<OccasionGroupId | null>(null)
  const [guests, setGuests] = useState<number | null>(null)
  const [budget, setBudget] = useState<BudgetBand | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const resultsRef = useRef<HTMLDivElement>(null)

  // Only offer budgets that at least one package can meet.
  const cheapest = Math.min(...experiencePackages.map((p) => p.base_price))
  const budgets = BUDGET_BANDS.filter((b) => b.max >= cheapest)

  /** Same rules as the catalogue; when the budget rules everything out, say so and show the nearest. */
  const { results, overBudget } = useMemo(() => {
    const fitting = experiencePackages
      .filter((p) => fitsGuests(p, guests) && matchesOccasionGroup(p, occasion))
      .sort((a, b) => priceForGuests(a, guests).total - priceForGuests(b, guests).total)
    const max = budgetMax(budget)
    const affordable = max == null ? fitting : fitting.filter((p) => priceForGuests(p, guests).total <= max)
    return {
      results: (affordable.length ? affordable : fitting).slice(0, 3),
      overBudget: !affordable.length && fitting.length > 0,
    }
  }, [experiencePackages, occasion, guests, budget])

  const show = () => {
    setSubmitted(true)
    window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }

  const occasionText = OCCASION_GROUPS.find((g) => g.id === occasion)?.[lang]
  const helpHref = whatsappHref(
    isAr
      ? `مرحبًا، أحتاج باقة ضيافة${occasionText ? ` (${occasionText})` : ''}${guests ? ` لـ ${guests} ضيف` : ''}.`
      : `Hello, I need a catering package${occasionText ? ` (${occasionText})` : ''}${guests ? ` for ${guests} guests` : ''}.`,
  )

  return (
    <div className="site-container py-6 sm:py-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-ios text-2xl font-semibold tracking-tight sm:text-3xl">
          {isAr ? 'ساعدني في اختيار الباقة' : 'Help me choose a package'}
        </h1>
        <p className="mt-1.5 text-[var(--ink-soft)]">
          {isAr ? 'أجب عن ثلاثة أسئلة ونعرض لك الأنسب.' : 'Answer three questions and we will show the best matches.'}
        </p>

        <div className="mt-6 space-y-7 rounded-2xl border border-[var(--line)] bg-secondary/25 p-4 sm:p-6">
          <fieldset>
            <legend className="mb-3 font-ios text-lg font-semibold">
              {isAr ? '1. ما هي مناسبتك؟' : '1. What is your occasion?'}
            </legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {OCCASION_GROUPS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={occasion === o.id}
                  onClick={() => setOccasion(o.id)}
                  className={choiceClass(occasion === o.id)}
                >
                  {o[lang]}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-3 font-ios text-lg font-semibold">
              {isAr ? '2. كم عدد الضيوف تقريبًا؟' : '2. About how many guests?'}
            </legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {GUEST_CHOICES.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={guests === n}
                  onClick={() => setGuests(n)}
                  className={cn(choiceClass(guests === n), 'text-center')}
                >
                  {n}
                </button>
              ))}
            </div>
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              value={guests ?? ''}
              onChange={(e) => setGuests(Number(e.target.value) || null)}
              aria-label={isAr ? 'أو اكتب العدد' : 'Or type the number'}
              placeholder={isAr ? 'أو اكتب العدد' : 'Or type the number'}
              className="mt-2 h-12 max-w-52 text-base"
            />
          </fieldset>

          <fieldset>
            <legend className="mb-3 font-ios text-lg font-semibold">
              {isAr ? '3. كم ميزانيتك؟ (اختياري)' : '3. What is your budget? (optional)'}
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {budgets.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={budget === b.id}
                  onClick={() => setBudget(budget === b.id ? null : b.id)}
                  className={choiceClass(budget === b.id)}
                >
                  {b.id === '1000_plus'
                    ? isAr
                      ? 'أكثر من 1000 ر.ع'
                      : 'Over 1000 OMR'
                    : isAr
                      ? `حتى ${b.max} ر.ع`
                      : `Up to ${b.max} OMR`}
                </button>
              ))}
            </div>
          </fieldset>

          <Button type="button" size="lg" className="w-full" disabled={!occasion || !guests} onClick={show}>
            {isAr ? 'اعرض الباقات المناسبة' : 'Show matching packages'}
          </Button>
        </div>
      </div>

      {submitted && (
        <div ref={resultsRef} className="mt-10 scroll-mt-24" aria-live="polite">
          <h2 className="font-ios text-2xl font-semibold">
            {results.length
              ? isAr
                ? 'الأنسب لك'
                : 'Best matches'
              : isAr
                ? 'لا توجد باقة جاهزة بهذه الاختيارات'
                : 'No ready package matches these choices'}
          </h2>
          {overBudget ? (
            <p className="mt-1.5 text-[var(--ink-soft)]">
              {isAr
                ? 'لا توجد باقة ضمن هذه الميزانية. هذه أقرب الباقات لعدد ضيوفك.'
                : 'Nothing fits this budget. These are the closest for your guest count.'}
            </p>
          ) : null}
          {results.length ? (
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {results.map((pkg, i) => (
                <PackageCard key={pkg.id} pkg={pkg} index={i} guests={guests} />
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-[var(--ink-soft)]">
              {isAr ? 'أرسل لنا التفاصيل ونرتب لك عرضًا.' : 'Send us the details and we will prepare an offer.'}
            </p>
          )}
          <Button
            render={<a href={helpHref} target="_blank" rel="noopener noreferrer" />}
            nativeButton={false}
            variant="outline"
            className="mt-6 w-full sm:w-auto"
          >
            <IconWhatsApp className="size-5 text-[#128C7E]" />
            {isAr ? 'أرسل التفاصيل على واتساب' : 'Send details on WhatsApp'}
          </Button>
        </div>
      )}
    </div>
  )
}

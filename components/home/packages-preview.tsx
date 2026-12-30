'use client'

import Link from 'next/link'
import { PackageCard } from '@/components/packages/package-card'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'
import { GUEST_CHOICES } from '@/lib/packages/display'
import type { ExperiencePackage } from '@/lib/experience/types'

/** Real packages with real prices, so a first-time visitor sees what is sold here. */
export function PackagesPreview({ packages, total }: { packages: ExperiencePackage[]; total: number }) {
  const { lang } = useLanguage()
  const isAr = lang === 'ar'
  if (!packages.length) return null

  return (
    <section id="packages" className="scroll-mt-24 border-t border-border bg-secondary/25 py-10 sm:py-14">
      <div className="site-container">
        <h2 className="font-ios text-2xl font-semibold tracking-tight sm:text-3xl">
          {isAr ? 'كم عدد ضيوفك؟' : 'How many guests?'}
        </h2>
        <p className="mt-1.5 text-muted-foreground">
          {isAr
            ? 'اختر أقرب رقم لتشاهد الباقات المناسبة وأسعارها.'
            : 'Pick the closest number to see matching packages and prices.'}
        </p>
        <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
          {GUEST_CHOICES.map((n) => (
            <Link
              key={n}
              href={`/packages?guests=${n}`}
              className="flex flex-col items-center rounded-2xl border border-[var(--line)] bg-white py-3 transition hover:border-brand-palm/40 hover:bg-brand-cream active:scale-[0.98]"
            >
              <span className="font-ios text-xl font-semibold text-brand-palm">{n}</span>
              <span className="text-xs text-[var(--ink-muted)]">{isAr ? 'ضيف تقريبًا' : 'guests or so'}</span>
            </Link>
          ))}
        </div>

        <h3 className="mt-10 font-ios text-xl font-semibold tracking-tight">
          {isAr ? 'أمثلة من الباقات' : 'Example packages'}
        </h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {packages.map((pkg, i) => (
            <PackageCard key={pkg.id} pkg={pkg} index={i} />
          ))}
        </div>
        <div className="mt-6 flex justify-center">
          <Button render={<Link href="/packages" />} nativeButton={false} size="lg" className="w-full sm:w-auto">
            {isAr ? `شاهد كل الباقات (${total})` : `See all packages (${total})`}
          </Button>
        </div>
      </div>
    </section>
  )
}

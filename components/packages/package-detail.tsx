'use client'

import { useCallback, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Check, Users } from '@phosphor-icons/react'
import { FlowSteps } from '@/components/packages/flow-steps'
import { SearchParamsListener } from '@/components/packages/search-params-listener'
import { IconWhatsApp } from '@/components/brand-icons'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'
import { formatOmr } from '@/lib/experience/pricing'
import type { ExperiencePackage } from '@/lib/experience/types'
import {
  guestRangeText,
  guestsText,
  packageImage,
  packageName,
  packagePhotos,
  parseGuests,
  priceForGuests,
} from '@/lib/packages/display'
import { whatsappHref } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

type FeatureGroupId = 'drinks' | 'snacks' | 'starters' | 'mains' | 'desserts' | 'other'

const GROUP_META: Record<
  FeatureGroupId,
  { ar: string; en: string; order: number; match: RegExp }
> = {
  drinks: {
    ar: 'مشروبات',
    en: 'Drinks',
    order: 1,
    match:
      /ماء|عصير|شاي|قهوة|juice|water|tea|coffee|watermelon|orange|cocktail|sparkling|فوار/i,
  },
  snacks: {
    ar: 'وجبات خفيفة',
    en: 'Snacks',
    order: 2,
    match:
      /لفائف|سلايدر|بيتزا|شاورما|ساندويش|(?:^|\s)بف\s|مافن|كوكيز|wrap|slider|pizza|shawarma|sandwich|puff|muffin|cookie|burrito|fatayer|ciabatta|brioche|falafel|kachori/i,
  },
  starters: {
    ar: 'مقبلات',
    en: 'Starters',
    order: 3,
    match:
      /حمص|متبل|سلطة|خبز|فتوش|سيزر|condiment|hummus|moutabal|salad|bread|fattoush|caesar|garden|lettuce|greek/i,
  },
  mains: {
    ar: 'أطباق رئيسية',
    en: 'Mains',
    order: 4,
    match:
      /برياني|أرز|سمك|مسالا|صالونة|كابولي|مكرونة|تندوري|صيادية|كفتة|سباغيتي|كستليت|سبانخ|فيليه|أوزي|دجاج مشوي|لحم|باستا|بطاطا|biriyani|rice|fish|masala|salona|kabuli|macaroni|tandoori|sayadieh|kofta|spaghetti|cutlet|spinach|fillet|ouzi|pasta|potato|chicken|beef|lamb|mushroom|okra|kadai|napolitana/i,
  },
  desserts: {
    ar: 'حلويات وفواكه',
    en: 'Desserts & fruit',
    order: 5,
    match:
      /فواكه|معجنات|كعكة|كيك|بسبوسة|كنافة|تارت|ريد فلفيت|أم علي|بافلوا|مهلبية|fruit|pastr|cake|basbousa|kunafa|tart|velvet|umm ali|pavlova|mahalabiya|date cake|dessert/i,
  },
  other: {
    ar: 'أخرى',
    en: 'Other',
    order: 6,
    match: /$a/,
  },
}

function groupFeatures(features: string[]) {
  const buckets = new Map<FeatureGroupId, string[]>()
  for (const feature of features) {
    const id =
      (Object.keys(GROUP_META) as FeatureGroupId[]).find(
        (key) => key !== 'other' && GROUP_META[key].match.test(feature),
      ) || 'other'
    const list = buckets.get(id) || []
    list.push(feature)
    buckets.set(id, list)
  }
  return [...buckets.entries()]
    .map(([id, items]) => ({ id, items, ...GROUP_META[id] }))
    .sort((a, b) => a.order - b.order)
}

export function PackageDetail({ pkg }: { pkg: ExperiencePackage }) {
  const { lang } = useLanguage()
  const isAr = lang === 'ar'
  const [guests, setGuests] = useState<number | null>(null)
  const readParams = useCallback(
    (params: URLSearchParams) => setGuests(parseGuests(params.get('guests'))),
    [],
  )

  const name = packageName(pkg, lang)
  const desc = isAr ? pkg.description_ar : pkg.description_en
  const features = (isAr ? pkg.features_ar : pkg.features_en).filter(Boolean)
  const supplierName = isAr ? pkg.supplier_name_ar : pkg.supplier_name_en
  const supplierDescription = isAr ? pkg.supplier_description_ar : pkg.supplier_description_en
  const price = priceForGuests(pkg, guests)
  const orderHref = `/experience?package=${pkg.slug}${guests ? `&guests=${guests}` : ''}`
  const photos = packagePhotos(pkg)
  // Headings only help on long menus; short packages read better as one list.
  const grouped = features.length > 8 ? groupFeatures(features) : null
  const extraGuests = pkg.max_guests > pkg.visits_per_week && pkg.per_guest_omr > 0

  const orderLabel = isAr ? 'اطلب هذه الباقة' : 'Order this package'
  const noPaymentNote = isAr
    ? 'لا تدفع الآن. نؤكد لك السعر النهائي أولًا.'
    : 'Nothing to pay now. We confirm the final price first.'
  const askHref = whatsappHref(
    isAr ? `مرحبًا، عندي سؤال عن باقة: ${name}` : `Hello, I have a question about the package: ${name}`,
  )

  const priceBlock = (
    <>
      <p className="font-ios text-3xl font-semibold text-brand-palm">{formatOmr(price.total, lang)}</p>
      <p className="mt-0.5 text-[var(--ink-soft)]">
        {isAr ? `السعر لـ ${guestsText(price.guests, lang)}` : `for ${guestsText(price.guests, lang)}`}
      </p>
      {extraGuests ? (
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          {isAr
            ? `كل ضيف إضافي بعد ${pkg.visits_per_week}: ${formatOmr(pkg.per_guest_omr, lang)}`
            : `Each guest above ${pkg.visits_per_week}: ${formatOmr(pkg.per_guest_omr, lang)}`}
        </p>
      ) : null}
    </>
  )

  return (
    <div className="flow-stage pb-28 md:pb-16">
      <SearchParamsListener onChange={readParams} />
      <div className="site-container space-y-6 py-5 sm:py-8">
        <FlowSteps current="detail" />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
          <div className="min-w-0 space-y-7">
            <header className="space-y-4">
              <div className="relative h-48 overflow-hidden rounded-2xl sm:h-72">
                <Image
                  src={packageImage(pkg)}
                  alt={name}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 720px"
                />
              </div>
              <div>
                {supplierName ? (
                  <p className="text-[var(--ink-soft)]">
                    {isAr ? 'تقدمها ' : 'By '}
                    <Link
                      href={pkg.supplier_slug ? `/packages/company/${pkg.supplier_slug}` : '/packages'}
                      className="font-semibold text-brand-palm underline underline-offset-4"
                    >
                      {supplierName}
                    </Link>
                  </p>
                ) : null}
                <h1 className="mt-1 font-ios text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
                  {name}
                </h1>
                <p className="mt-2 text-[1.05rem] leading-relaxed text-[var(--ink-soft)]">{desc}</p>
                <p className="mt-2 flex items-center gap-2 text-[var(--ink-soft)]">
                  <Users weight="duotone" className="size-5 text-brand-palm" aria-hidden />
                  {isAr ? 'تناسب ' : 'Fits '}
                  {guestRangeText(pkg.min_guests, pkg.max_guests, lang)}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--line)] bg-white p-4 lg:hidden">{priceBlock}</div>
            </header>

            <section>
              <h2 className="font-ios text-xl font-semibold tracking-tight">
                {isAr ? 'ماذا تشمل الباقة؟' : 'What’s included?'}
              </h2>
              {!features.length ? (
                <p className="mt-2 text-[var(--ink-muted)]">
                  {isAr ? 'لا توجد تفاصيل بعد. اسألنا على واتساب.' : 'No details listed yet. Ask us on WhatsApp.'}
                </p>
              ) : grouped ? (
                <div className="mt-3 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                  {grouped.map((group) => (
                    <div key={group.id}>
                      <h3 className="font-semibold text-brand-palm">{group[lang]}</h3>
                      <FeatureList items={group.items} />
                    </div>
                  ))}
                </div>
              ) : (
                <FeatureList items={features} className="sm:grid-cols-2" />
              )}
            </section>

            {photos.length ? (
              <section>
                <h2 className="font-ios text-xl font-semibold tracking-tight">
                  {isAr ? 'صور من تقديم الشركة' : 'Photos from the company'}
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {photos.map((src) => (
                    <div key={src} className="relative h-44 overflow-hidden rounded-xl sm:h-64">
                      <Image src={src} alt="" fill className="object-cover" sizes="(max-width: 640px) 50vw, 360px" />
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {supplierDescription ? (
              <section>
                <h2 className="font-ios text-xl font-semibold tracking-tight">
                  {isAr ? `عن ${supplierName}` : `About ${supplierName}`}
                </h2>
                <p className="mt-2 leading-relaxed text-[var(--ink-soft)]">{supplierDescription}</p>
              </section>
            ) : null}

            <a
              href={askHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#0f7a6e] underline underline-offset-4 lg:hidden"
            >
              <IconWhatsApp className="size-5" />
              {isAr ? 'عندك سؤال؟ اسألنا على واتساب' : 'Questions? Ask on WhatsApp'}
            </a>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl border border-[var(--line)] bg-white p-5">
              {priceBlock}
              <Button render={<Link href={orderHref} />} nativeButton={false} size="lg" className="mt-5 w-full">
                {orderLabel}
              </Button>
              <p className="mt-2 text-center text-sm text-[var(--ink-muted)]">{noPaymentNote}</p>
              <Button
                render={<a href={askHref} target="_blank" rel="noopener noreferrer" />}
                nativeButton={false}
                variant="outline"
                className="mt-4 w-full"
              >
                <IconWhatsApp className="size-5 text-[#128C7E]" />
                {isAr ? 'اسألنا على واتساب' : 'Ask on WhatsApp'}
              </Button>
            </div>
          </aside>
        </div>
      </div>

      {/* Phone / tablet order bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-white p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] lg:hidden">
        <div className="mx-auto max-w-2xl">
          <Button render={<Link href={orderHref} />} nativeButton={false} size="lg" className="w-full">
            {orderLabel} · {formatOmr(price.total, lang)}
          </Button>
          <p className="mt-1.5 text-center text-xs text-[var(--ink-soft)]">{noPaymentNote}</p>
        </div>
      </div>
    </div>
  )
}

function FeatureList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn('mt-2 grid gap-x-8 gap-y-2', className)}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 leading-relaxed">
          <Check weight="bold" className="mt-1.5 size-4 shrink-0 text-brand-palm" aria-hidden />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  )
}

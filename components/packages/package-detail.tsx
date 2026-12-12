'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Buildings, Check, Users } from '@phosphor-icons/react'
import { FlowSteps } from '@/components/packages/flow-steps'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'
import { formatOmr } from '@/lib/experience/pricing'
import type { ExperiencePackage } from '@/lib/experience/types'
import { cn } from '@/lib/utils'
import { DEFAULT_PACKAGE_COVER } from '@/lib/packages/cover'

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
      /لفائف|سلايدر|بيتزا|شاورما|ساندويش|بف|مافن|كوكيز|wrap|slider|pizza|shawarma|sandwich|puff|muffin|cookie|burrito|fatayer|ciabatta|brioche|falafel|kachori/i,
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
  const name = isAr ? pkg.name_ar : pkg.name_en
  const desc = isAr ? pkg.description_ar : pkg.description_en
  const features = isAr ? pkg.features_ar : pkg.features_en
  const supplierName = isAr ? pkg.supplier_name_ar : pkg.supplier_name_en
  const companyHref = pkg.supplier_slug
    ? `/packages/company/${pkg.supplier_slug}`
    : '/packages'
  const BackArrow = isAr ? ArrowRight : ArrowLeft
  const showSupplierLogo = Boolean(
    pkg.supplier_logo_url &&
      /logo|logo-mark|logo-full/i.test(pkg.supplier_logo_url) &&
      pkg.supplier_logo_url !== pkg.cover_image &&
      !pkg.gallery?.includes(pkg.supplier_logo_url),
  )
  const grouped = groupFeatures(features.filter(Boolean))
  const cover = pkg.cover_image || DEFAULT_PACKAGE_COVER
  const gallery = (pkg.gallery?.length ? pkg.gallery : [cover]).filter(
    (src, i, arr) => src && arr.indexOf(src) === i,
  )
  const badge = isAr ? pkg.badge_ar : pkg.badge_en

  return (
    <div className="flow-stage pb-28 sm:pb-16">
      {/* Full-bleed hero */}
      <section className="relative isolate min-h-[min(68vh,34rem)] w-full overflow-hidden">
        <div className="pkg-ken absolute inset-0">
          <Image
            src={cover}
            alt={name}
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
        </div>
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(46,20,46,0.15)_0%,rgba(46,20,46,0.25)_40%,rgba(46,20,46,0.88)_100%)]"
          aria-hidden
        />

        <div className="site-container relative flex min-h-[min(68vh,34rem)] flex-col justify-end pb-8 pt-24 sm:pb-10 sm:pt-28">
          <nav
            className="pkg-enter mb-4 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#f7f1e7]/75"
            aria-label={isAr ? 'مسار التنقل' : 'Breadcrumb'}
          >
            <Link href="/packages" className="transition hover:text-[#f7f1e7]">
              {isAr ? 'الشركات' : 'Companies'}
            </Link>
            <span aria-hidden>/</span>
            <Link href={companyHref} className="transition hover:text-[#f7f1e7]">
              {supplierName || (isAr ? 'الشركة' : 'Company')}
            </Link>
            <span aria-hidden>/</span>
            <span className="max-w-[12rem] truncate text-[#f7f1e7] sm:max-w-none">{name}</span>
          </nav>

          <div className="pkg-enter max-w-3xl" style={{ ['--pkg-i' as string]: 1 }}>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {badge ? (
                <span className="rounded-full bg-[#c8962e] px-2.5 py-1 font-ios text-[0.65rem] font-semibold text-[#2a122a]">
                  {badge}
                </span>
              ) : null}
              {supplierName ? (
                <Link
                  href={companyHref}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[0.7rem] font-semibold text-[#f7f1e7] backdrop-blur-sm transition hover:bg-white/20"
                >
                  {showSupplierLogo ? (
                    <span className="relative size-5 overflow-hidden rounded-full bg-black">
                      <Image
                        src={pkg.supplier_logo_url!}
                        alt=""
                        fill
                        className="object-contain"
                        sizes="20px"
                      />
                    </span>
                  ) : (
                    <Buildings weight="duotone" className="size-3.5 text-[#e0c48a]" />
                  )}
                  {supplierName}
                </Link>
              ) : null}
            </div>

            <h1 className="font-ios text-[1.75rem] font-semibold leading-tight tracking-tight text-[#f7f1e7] sm:text-4xl md:text-[2.5rem]">
              {name}
            </h1>
            {desc ? (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#f7f1e7]/88 sm:text-base">
                {desc}
              </p>
            ) : null}
          </div>

          {/* Meta strip */}
          <div
            className="pkg-enter mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-[#f7f1e7] backdrop-blur-md sm:mt-6 sm:rounded-2xl sm:px-5"
            style={{ ['--pkg-i' as string]: 2 }}
          >
            <p className="font-ios text-base font-semibold sm:text-lg">
              <span className="me-1.5 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[#e0c48a]">
                {isAr ? 'يبدأ من' : 'From'}
              </span>
              {formatOmr(pkg.base_price, lang)}
            </p>
            <span className="hidden h-4 w-px bg-white/25 sm:block" aria-hidden />
            <p className="inline-flex items-center gap-1.5 text-[#f7f1e7]/90">
              <Users weight="duotone" className="size-4 text-[#e0c48a]" />
              {isAr
                ? `${pkg.min_guests}–${pkg.max_guests} ضيفًا`
                : `${pkg.min_guests}–${pkg.max_guests} guests`}
            </p>
            {pkg.per_guest_omr ? (
              <>
                <span className="hidden h-4 w-px bg-white/25 sm:block" aria-hidden />
                <p className="text-[#f7f1e7]/85">
                  {formatOmr(Number(pkg.per_guest_omr), lang)}
                  <span className="ms-1 text-xs opacity-80">
                    {isAr ? '/ ضيف' : '/ guest'}
                  </span>
                </p>
              </>
            ) : null}
          </div>
        </div>
      </section>

      <div className="site-container space-y-8 py-8 sm:space-y-10 sm:py-10">
        <div className="pkg-enter flex flex-wrap items-center justify-between gap-3">
          <FlowSteps
            current="detail"
            companyHref={companyHref}
            packageHref={`/packages/${pkg.slug}`}
          />
          <Link
            href={companyHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-palm transition hover:underline"
          >
            <BackArrow weight="bold" className="size-3.5" />
            {isAr ? 'باقات الشركة' : 'Company packages'}
          </Link>
        </div>

        {/* Included strips */}
        <section className="pkg-enter space-y-4" style={{ ['--pkg-i' as string]: 1 }}>
          <div>
            <h2 className="font-ios text-xl font-semibold tracking-tight text-[var(--ink)]">
              {isAr ? 'تتضمن التجربة' : 'What’s included'}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              {isAr
                ? `${features.length} عنصر مشمول في هذه الباقة`
                : `${features.length} items included in this package`}
            </p>
          </div>

          {grouped.length ? (
            <div className="space-y-5">
              {grouped.map((group) => (
                <div key={group.id}>
                  <p className="mb-2 font-ios text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-brand-palm/80">
                    {isAr ? group.ar : group.en}
                  </p>
                  <ul className="flex flex-col gap-2">
                    {group.items.map((item, itemIndex) => (
                      <li
                        key={item}
                        style={{ ['--flow-i' as string]: Math.min(itemIndex, 6) }}
                        className={cn(
                          'flow-strip flex items-center gap-3 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5',
                          'shadow-[0_8px_24px_-22px_rgba(31,26,23,0.4)]',
                        )}
                      >
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-sand/20 text-brand-palm">
                          <Check weight="bold" className="size-3.5" />
                        </span>
                        <span className="min-w-0 flex-1 text-sm font-medium text-[var(--ink)]">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-muted)]">
              {isAr ? 'لا توجد تفاصيل مشمولة بعد.' : 'No included items listed yet.'}
            </p>
          )}
        </section>

        {/* Gallery strip */}
        {gallery.length > 0 ? (
          <section className="pkg-enter space-y-3" style={{ ['--pkg-i' as string]: 2 }}>
            <h2 className="font-ios text-xl font-semibold tracking-tight text-[var(--ink)]">
              {isAr ? 'من أجواء التقديم' : 'Presentation gallery'}
            </h2>
            <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:thin]">
              {gallery.map((src) => (
                <div
                  key={src}
                  className="relative h-36 w-[min(78vw,18rem)] shrink-0 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--paper-deep)] sm:h-44 sm:w-72"
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width:640px) 78vw, 288px"
                  />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Desktop CTAs */}
        <div className="pkg-enter hidden flex-wrap gap-3 sm:flex" style={{ ['--pkg-i' as string]: 3 }}>
          <Button
            render={<Link href={`/experience?package=${pkg.slug}`} />}
            nativeButton={false}
            size="lg"
            className="h-12 rounded-full px-8 font-ios"
          >
            {isAr ? 'خصص تجربتك' : 'Customize Your Experience'}
          </Button>
          <Button
            render={<Link href={companyHref} />}
            nativeButton={false}
            variant="outline"
            size="lg"
            className="h-12 rounded-full px-8 font-ios"
          >
            {isAr ? 'باقات الشركة' : 'Company packages'}
          </Button>
        </div>
      </div>

      {/* Sticky mobile CTA */}
      <div className="pkg-enter fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-white/95 p-3 backdrop-blur-md sm:hidden" style={{ ['--pkg-i' as string]: 4 }}>
        <div className="mx-auto flex max-w-lg gap-2">
          <Button
            render={<Link href={companyHref} />}
            nativeButton={false}
            variant="outline"
            className="h-11 flex-1 rounded-full font-ios text-sm"
          >
            {isAr ? 'باقات الشركة' : 'Company packages'}
          </Button>
          <Button
            render={<Link href={`/experience?package=${pkg.slug}`} />}
            nativeButton={false}
            className="h-11 flex-[1.35] rounded-full font-ios text-sm"
          >
            {isAr ? 'خصص تجربتك' : 'Customize'}
          </Button>
        </div>
      </div>
    </div>
  )
}

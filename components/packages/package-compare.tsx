'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { X } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Button } from '@/components/ui/button'
import { guestRangeText, guestsText, packageName, priceForGuests } from '@/lib/packages/display'
import { formatOmr } from '@/lib/experience/pricing'
import type { ExperiencePackage } from '@/lib/experience/types'

export function PackageCompare({
  packages,
  guests = null,
  onClose,
}: {
  packages: ExperiencePackage[]
  guests?: number | null
  onClose: () => void
}) {
  const { lang } = useLanguage()

  const isAr = lang === 'ar'
  const rows: { label: string; value: (p: ExperiencePackage) => ReactNode }[] = [
    {
      label: isAr ? 'السعر' : 'Price',
      value: (p) => {
        const price = priceForGuests(p, guests)
        return `${formatOmr(price.total, lang)} ${isAr ? (price.upTo ? 'حتى' : 'لـ') : price.upTo ? 'for up to' : 'for'} ${guestsText(price.guests, lang)}`
      },
    },
    {
      label: isAr ? 'عدد الضيوف' : 'Guests',
      value: (p) => guestRangeText(p.min_guests, p.max_guests, lang),
    },
    {
      label: isAr ? 'الشركة' : 'Company',
      value: (p) => (isAr ? p.supplier_name_ar : p.supplier_name_en) || '—',
    },
    {
      label: isAr ? 'تشمل' : 'Includes',
      value: (p) => (
        <ul className="space-y-1">
          {(isAr ? p.features_ar : p.features_en).map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      ),
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-6">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-t-2xl bg-background p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-ios text-xl font-semibold">
            {lang === 'ar' ? 'مقارنة الباقات' : 'Compare packages'}
          </h2>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-secondary" aria-label={isAr ? 'إغلاق' : 'Close'}>
            <X className="size-5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="p-3 text-start font-medium text-muted-foreground" />
                {packages.map((p) => (
                  <th key={p.id} className="p-3 text-start font-ios font-semibold">
                    {packageName(p, lang)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-border/70 align-top">
                  <td className="p-3 text-muted-foreground">{row.label}</td>
                  {packages.map((p) => (
                    <td key={p.id} className="p-3 font-medium">
                      {row.value(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {packages.map((p) => (
            <Button
              key={p.id}
              render={<Link href={`/packages/${p.slug}${guests ? `?guests=${guests}` : ''}`} />}
              nativeButton={false}
              className="h-10 rounded-full px-4 font-ios"
            >
              {packageName(p, lang)}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}

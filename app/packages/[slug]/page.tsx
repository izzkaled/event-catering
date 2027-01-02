import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { PackageDetail } from '@/components/packages/package-detail'
import { PackageViewBeacon } from '@/components/packages/package-view-beacon'
import { JsonLdPackage } from '@/components/seo/json-ld-package'
import {
  getPublishedPackageBySlugCached,
} from '@/lib/cache/storefront'
import { formatOmr } from '@/lib/experience/pricing'
import { guestRangeText, packageImage, priceForGuests } from '@/lib/packages/display'
import { SITE_NAME, SITE_NAME_AR, SITE_URL, pageOpenGraph } from '@/lib/seo'

export const revalidate = 60

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const pkg = await getPublishedPackageBySlugCached(slug)
  if (!pkg) return { title: 'Package' }
  const title = pkg.name_ar
  // Several packages share one description, so price and guest count keep each snippet distinct.
  const price = priceForGuests(pkg, null)
  const description = [
    pkg.description_ar?.trim().replace(/[.\s]+$/, ''),
    `${formatOmr(price.total, 'ar')}، ${guestRangeText(pkg.min_guests, pkg.max_guests, 'ar')}`,
    `اطلبها أونلاين من ${pkg.supplier_name_ar || SITE_NAME_AR} في مسقط`,
  ]
    .filter(Boolean)
    .join('. ')
  const url = `${SITE_URL}/packages/${slug}`
  const image = packageImage(pkg)
  return {
    title,
    description,
    keywords: [pkg.name_ar, pkg.name_en, 'ضيافة', 'كاترينج', 'Event Catering Oman', SITE_NAME],
    alternates: { canonical: url },
    openGraph: pageOpenGraph({
      title,
      description,
      url,
      // Stock scenes say nothing about this package; use the share cover for those.
      image: image.startsWith('/images/brand/') ? undefined : image,
    }),
  }
}

export default async function PackageDetailPage({ params }: Props) {
  const { slug } = await params
  const pkg = await getPublishedPackageBySlugCached(slug)
  if (!pkg) notFound()

  return (
    <div className="page-shell flex min-h-screen flex-col">
      <JsonLdPackage
        pkg={{
          slug,
          name_ar: pkg.name_ar,
          name_en: pkg.name_en,
          description_ar: pkg.description_ar,
          description_en: pkg.description_en,
          price_omr: pkg.price_omr,
          cover_image: pkg.cover_image,
        }}
      />
      <SiteHeader />
      <main className="min-w-0 flex-1 overflow-x-clip">
        <PackageDetail pkg={pkg} />
      </main>
      <SiteFooter />
      <PackageViewBeacon packageId={pkg.id} />
    </div>
  )
}

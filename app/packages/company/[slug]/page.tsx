import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { PackagesCatalog } from '@/components/packages/packages-catalog'
import {
  getActiveCategoriesCached,
  getPublishedPackagesBySupplierSlugCached,
  getStorefrontSupplierBySlugCached,
  getStorefrontSuppliersCached,
} from '@/lib/cache/storefront'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'
export const dynamicParams = true

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const suppliers = await getStorefrontSuppliersCached()
  return suppliers.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supplier = await getStorefrontSupplierBySlugCached(slug)
  if (!supplier) {
    return { title: 'شركة غير موجودة' }
  }
  const titleAr = `${supplier.name_ar} | باقات الضيافة`
  const titleEn = `${supplier.name_en} | Hospitality packages`
  const description =
    supplier.description_ar ||
    supplier.description_en ||
    `باقات ${supplier.name_ar} للضيافة والكاترينج.`

  return {
    title: titleAr,
    description,
    alternates: { canonical: `${SITE_URL}/packages/company/${slug}` },
    openGraph: {
      title: titleEn,
      description,
      url: `${SITE_URL}/packages/company/${slug}`,
    },
  }
}

export default async function CompanyPackagesPage({ params }: Props) {
  const { slug: rawSlug } = await params
  const slug = rawSlug.trim().toLowerCase()

  const [supplier, packages, categories] = await Promise.all([
    getStorefrontSupplierBySlugCached(slug),
    getPublishedPackagesBySupplierSlugCached(slug),
    getActiveCategoriesCached(),
  ])

  const company =
    supplier ||
    (packages[0]
      ? {
          id: packages[0].supplier_id || slug,
          slug,
          name_ar: packages[0].supplier_name_ar || slug,
          name_en: packages[0].supplier_name_en || slug,
          description_ar: packages[0].supplier_description_ar || null,
          description_en: packages[0].supplier_description_en || null,
          logo_url: packages[0].supplier_logo_url || null,
          package_count: packages.length,
          cover_image: packages[0].cover_image || null,
          sort_order: 0,
        }
      : null)

  if (!company) notFound()

  return (
    <div className="page-shell flex min-h-screen flex-col">
      <SiteHeader />
      <main className="min-w-0 flex-1 overflow-x-clip">
        <PackagesCatalog
          packages={packages}
          categories={categories}
          company={{
            slug: company.slug,
            name_ar: company.name_ar,
            name_en: company.name_en,
            description_ar: company.description_ar,
            description_en: company.description_en,
            logo_url: company.logo_url,
            package_count: company.package_count,
          }}
        />
      </main>
      <SiteFooter />
    </div>
  )
}

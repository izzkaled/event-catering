import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { SuppliersCatalog } from '@/components/packages/suppliers-catalog'
import { getStorefrontSuppliersCached } from '@/lib/cache/storefront'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-static'
export const revalidate = 60

export const metadata: Metadata = {
  title: 'شركات الضيافة والكاترينج في عُمان | اختر ثم تصفّح الباقات',
  description:
    'اختر شركة الضيافة المشاركة أولاً، ثم تصفّح باقاتها للكاترينج والاجتماعات والمناسبات في عُمان.',
  keywords: [
    'شركات كاترينج عمان',
    'موردو ضيافة مسقط',
    'باقات ضيافة',
    'ضيافة شركات',
    'catering companies Oman',
  ],
  alternates: { canonical: `${SITE_URL}/packages` },
  openGraph: {
    title: 'شركات الضيافة والكاترينج في عُمان',
    description: 'اختر الشركة أولاً ثم استعرض باقاتها.',
    url: `${SITE_URL}/packages`,
  },
}

export default async function PackagesPage() {
  const suppliers = await getStorefrontSuppliersCached()

  return (
    <div className="page-shell flex min-h-screen flex-col">
      <SiteHeader />
      <main className="min-w-0 flex-1 overflow-x-clip">
        <SuppliersCatalog suppliers={suppliers} />
      </main>
      <SiteFooter />
    </div>
  )
}

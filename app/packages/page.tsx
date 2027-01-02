import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { PackagesCatalog } from '@/components/packages/packages-catalog'
import { getExperiencePackagesCached } from '@/lib/cache/storefront'
import { SITE_URL, pageOpenGraph } from '@/lib/seo'

export const dynamic = 'force-static'
export const revalidate = 60

export const metadata: Metadata = {
  title: 'باقات كاترينج وضيافة في مسقط بالأسعار',
  description:
    'قارن باقات الكاترينج والضيافة من شركات في مسقط حسب عدد الضيوف والمناسبة، مع السعر وما تشمله كل باقة.',
  keywords: [
    'شركات كاترينج عمان',
    'موردو ضيافة مسقط',
    'باقات ضيافة',
    'ضيافة شركات',
    'catering companies Oman',
  ],
  alternates: { canonical: `${SITE_URL}/packages` },
  openGraph: pageOpenGraph({
    title: 'باقات كاترينج وضيافة في مسقط بالأسعار',
    description: 'قارن الباقات حسب عدد الضيوف والمناسبة.',
    url: `${SITE_URL}/packages`,
  }),
}

export default async function PackagesPage() {
  const packages = await getExperiencePackagesCached()

  return (
    <div className="page-shell flex min-h-screen flex-col">
      <SiteHeader />
      <main className="min-w-0 flex-1 overflow-x-clip">
        <PackagesCatalog packages={packages} />
      </main>
      <SiteFooter />
    </div>
  )
}

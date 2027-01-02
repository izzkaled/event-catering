import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Hero } from '@/components/home/hero'
import { OccasionsSection } from '@/components/home/occasions-section'
import { HowItWorks } from '@/components/home/how-it-works'
import { HelpSection } from '@/components/home/help-section'
import { PackagesPreview } from '@/components/home/packages-preview'
import { getExperiencePackagesCached } from '@/lib/cache/storefront'
import type { ExperiencePackage } from '@/lib/experience/types'
import { JsonLdBusiness } from '@/components/seo/json-ld-business'
import { SEO_DESCRIPTION, SEO_TITLE_DEFAULT, SITE_URL, pageOpenGraph } from '@/lib/seo'

/** Marketing homepage — static shell + ISR revalidation for CDN absorption. */
export const dynamic = 'force-static'
export const revalidate = 300

export const metadata: Metadata = {
  title: { absolute: SEO_TITLE_DEFAULT },
  description: SEO_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: pageOpenGraph({
    title: SEO_TITLE_DEFAULT,
    description: SEO_DESCRIPTION,
    url: SITE_URL,
  }),
}

/** Up to three examples: what admins marked popular/featured, topped up by price. */
function pickExamples(packages: ExperiencePackage[]) {
  const rank = (p: ExperiencePackage) => (p.is_popular ? 0 : p.is_featured ? 1 : 2)
  return [...packages]
    .sort((a, b) => rank(a) - rank(b) || a.base_price - b.base_price)
    .slice(0, 3)
    .sort((a, b) => a.base_price - b.base_price)
}

export default async function HomePage() {
  const packages = await getExperiencePackagesCached()
  const facts = packages.length
    ? {
        packageCount: packages.length,
        fromPrice: Math.min(...packages.map((p) => p.base_price)),
      }
    : null

  return (
    <div className="page-shell flex min-h-screen flex-col">
      <JsonLdBusiness />
      <SiteHeader />
      <main className="min-w-0 flex-1">
        <Hero facts={facts} />
        <HowItWorks />
        <PackagesPreview packages={pickExamples(packages)} total={packages.length} />
        <OccasionsSection />
        <HelpSection />
      </main>
      <SiteFooter />
    </div>
  )
}

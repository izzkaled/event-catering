import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ExperienceBuilder } from '@/components/experience/experience-builder'
import { resolveServicesForPackage } from '@/lib/experience/service-catalog'
import { parseGuests } from '@/lib/packages/display'
import { getActiveServices, getExperiencePackageBySlug, incrementPackageStat } from '@/lib/packages/queries'

export const dynamic = 'force-dynamic'

/** Order form for a chosen package; the package page itself is what should rank. */
export const metadata: Metadata = {
  title: 'خصّص طلبك',
  robots: { index: false, follow: true },
}

type Props = {
  searchParams: Promise<{ package?: string; experience?: string; request?: string; guests?: string }>
}

async function BuilderInner({ searchParams }: Props) {
  const sp = await searchParams
  const slug = sp.package
  if (!slug) redirect('/packages')
  const pkg = await getExperiencePackageBySlug(slug)
  if (!pkg) notFound()
  if (!pkg.id.startsWith('fallback-')) {
    void incrementPackageStat(pkg.id, 'customizations_count')
  }
  const dbServices = await getActiveServices()
  const services = resolveServicesForPackage(dbServices, pkg)
  return (
    <ExperienceBuilder
      pkg={pkg}
      services={services}
      initialDraftId={sp.experience || null}
      initialGuests={parseGuests(sp.guests)}
    />
  )
}

export default function ExperiencePage(props: Props) {
  return (
    <div className="page-shell flex min-h-screen flex-col">
      <SiteHeader />
      <main className="min-w-0 flex-1 overflow-x-clip">
        <Suspense fallback={<div className="site-container py-16">…</div>}>
          <BuilderInner {...props} />
        </Suspense>
      </main>
      <div className="hidden sm:block">
        <SiteFooter />
      </div>
    </div>
  )
}

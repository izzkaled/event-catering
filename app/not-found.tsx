import Link from 'next/link'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

export default function NotFound() {
  return (
    <div className="page-shell flex min-h-screen flex-col">
      <SiteHeader />
      <main className="site-container flex min-w-0 flex-1 flex-col items-center justify-center py-20 text-center">
        <p className="font-ios text-sm font-semibold text-brand-palm">404</p>
        <h1 className="mt-2 font-ios text-3xl font-semibold text-[var(--ink)]">الصفحة غير موجودة</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
          الرابط غير صحيح أو الصفحة نُقلت. يمكنك العودة للرئيسية أو تصفح الباقات.
        </p>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">This page could not be found.</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full bg-brand-palm px-5 text-sm font-semibold text-brand-cream"
          >
            الرئيسية
          </Link>
          <Link
            href="/packages"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--line)] px-5 text-sm font-semibold text-brand-palm"
          >
            الباقات
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

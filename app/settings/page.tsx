import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { SettingsPanel } from '@/components/settings-panel'

export const metadata: Metadata = {
  title: 'الإعدادات',
  robots: { index: false, follow: true },
}

export default function SettingsPage() {
  return (
    <div className="page-shell flex min-h-screen flex-col">
      <SiteHeader />
      <main className="min-w-0 flex-1 overflow-x-clip">
        <SettingsPanel />
      </main>
      <div className="hidden sm:block">
        <SiteFooter />
      </div>
    </div>
  )
}

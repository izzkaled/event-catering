import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { AssistantChat } from '@/components/home/assistant-chat'
import { SITE_NAME } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'مساعد إيفنت',
  description: 'اسأل مساعد إيفنت عن باقات الضيافة والأسعار والمناطق وطريقة الطلب.',
  robots: { index: false, follow: true },
  openGraph: {
    title: `مساعد إيفنت | ${SITE_NAME}`,
  },
}

export default function AssistantPage() {
  return (
    <div className="page-shell flex min-h-svh flex-col">
      <SiteHeader />
      <main className="min-w-0 flex-1 overflow-hidden">
        <AssistantChat />
      </main>
    </div>
  )
}

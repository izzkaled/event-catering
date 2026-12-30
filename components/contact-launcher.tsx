'use client'

import { usePathname } from 'next/navigation'
import { IconWhatsApp } from '@/components/brand-icons'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'
import { whatsappHref } from '@/lib/whatsapp'

/** One-tap WhatsApp on larger screens. Phones have it in the top bar, where it covers nothing. */
export function ContactLauncher() {
  const pathname = usePathname() || ''
  const { lang } = useLanguage()
  if (/^\/(admin|assistant)/.test(pathname)) return null

  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={lang === 'ar' ? 'تواصل معنا على واتساب' : 'Contact us on WhatsApp'}
      className={cn(
        'fixed bottom-6 end-6 z-[45] hidden size-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg ring-2 ring-white transition hover:scale-105 active:scale-95',
        // On tablets it would sit on the order form's "next" button.
        pathname === '/experience' ? 'xl:flex' : 'md:flex',
      )}
    >
      <IconWhatsApp className="size-6" />
    </a>
  )
}

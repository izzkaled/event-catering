'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CaretLeft, CaretRight, Check, Translate, UserCircle } from '@phosphor-icons/react'
import { IconInstagram, IconWhatsApp } from '@/components/brand-icons'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'

const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP || '96897021006').replace(/\D/g, '')
const INSTAGRAM =
  process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() ||
  'https://www.instagram.com/eventts.om?dmpr=dXIwM21rdjkwbGNr'

const LANGUAGES = [
  { code: 'ar', label: 'العربية', hint: 'Arabic' },
  { code: 'en', label: 'English', hint: 'الإنجليزية' },
] as const

export function SettingsPanel() {
  const { lang, setLang, tx, dir } = useLanguage()
  const [loggedIn, setLoggedIn] = useState(false)
  const Chevron = dir === 'rtl' ? CaretLeft : CaretRight

  useEffect(() => {
    fetch('/api/profile')
      .then((res) => setLoggedIn(res.ok))
      .catch(() => setLoggedIn(false))
  }, [])

  const rowClass =
    'flex min-h-14 items-center gap-3 px-4 py-3 transition hover:bg-[var(--paper-deep)]/60 active:bg-[var(--paper-deep)]'

  return (
    <div dir={dir} className="site-container max-w-xl space-y-6 py-6 sm:py-10">
      <header>
        <h1 className="font-ios text-2xl font-semibold tracking-tight text-[var(--ink)]">
          {tx('الإعدادات', 'Settings')}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          {tx('اللغة والحساب والتواصل.', 'Language, account, and contact.')}
        </p>
      </header>

      <section aria-labelledby="settings-language">
        <h2
          id="settings-language"
          className="mb-2 flex items-center gap-2 px-1 text-xs font-semibold text-[var(--ink-muted)]"
        >
          <Translate weight="bold" className="size-4" aria-hidden />
          {tx('اللغة', 'Language')}
        </h2>
        <div
          role="radiogroup"
          aria-labelledby="settings-language"
          className="divide-y divide-[var(--line)] overflow-hidden rounded-2xl border border-[var(--line)] bg-white"
        >
          {LANGUAGES.map((option) => {
            const active = lang === option.code
            return (
              <button
                key={option.code}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setLang(option.code)}
                className={cn(rowClass, 'w-full text-start')}
              >
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      'block text-[0.95rem] font-semibold text-[var(--ink)]',
                      option.code === 'ar' ? 'font-ar' : 'font-en',
                    )}
                  >
                    {option.label}
                  </span>
                  <span className="block text-xs text-[var(--ink-muted)]">{option.hint}</span>
                </span>
                <span
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-full border transition',
                    active
                      ? 'border-brand-palm bg-brand-palm text-white'
                      : 'border-[var(--line)] text-transparent',
                  )}
                  aria-hidden
                >
                  <Check weight="bold" className="size-3.5" />
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="settings-account">
        <h2
          id="settings-account"
          className="mb-2 px-1 text-xs font-semibold text-[var(--ink-muted)]"
        >
          {tx('الحساب', 'Account')}
        </h2>
        <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
          <Link href={loggedIn ? '/profile' : '/auth/login'} className={rowClass}>
            <UserCircle weight="duotone" className="size-5 shrink-0 text-brand-palm" aria-hidden />
            <span className="flex-1 text-[0.95rem] font-semibold text-[var(--ink)]">
              {loggedIn ? tx('ملفي الشخصي', 'My profile') : tx('تسجيل الدخول', 'Sign in')}
            </span>
            <Chevron weight="bold" className="size-4 text-[var(--ink-muted)]" aria-hidden />
          </Link>
        </div>
      </section>

      <section aria-labelledby="settings-contact">
        <h2
          id="settings-contact"
          className="mb-2 px-1 text-xs font-semibold text-[var(--ink-muted)]"
        >
          {tx('تواصل معنا', 'Contact us')}
        </h2>
        <div className="divide-y divide-[var(--line)] overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
          <a
            href={`https://wa.me/${WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className={rowClass}
          >
            <IconWhatsApp className="size-5 shrink-0 text-[#25D366]" />
            <span className="flex-1 text-[0.95rem] font-semibold text-[var(--ink)]">WhatsApp</span>
            <Chevron weight="bold" className="size-4 text-[var(--ink-muted)]" aria-hidden />
          </a>
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className={rowClass}>
            <IconInstagram className="size-5 shrink-0 text-[#dd2a7b]" />
            <span className="flex-1 text-[0.95rem] font-semibold text-[var(--ink)]">Instagram</span>
            <Chevron weight="bold" className="size-4 text-[var(--ink-muted)]" aria-hidden />
          </a>
        </div>
      </section>
    </div>
  )
}

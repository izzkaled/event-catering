'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ChatCircle, GearSix, House, Stack, UserCircle } from '@phosphor-icons/react'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'

const HIDDEN_PREFIXES = ['/admin', '/auth', '/booking']

/** Spacer height: floating bar + float gap + safe area */
const NAV_SPACE =
  'h-[calc(4.85rem+env(safe-area-inset-bottom,0px))] md:hidden'

export function MobileBottomNav() {
  const pathname = usePathname()
  const { t, dir, lang } = useLanguage()
  const [loggedIn, setLoggedIn] = useState(false)
  const shellRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/profile')
      .then((res) => setLoggedIn(res.ok))
      .catch(() => setLoggedIn(false))
  }, [pathname])

  // A package page has its own order bar at the bottom; two bars would overlap.
  const onPackageDetail = /^\/packages\/[^/]+$/.test(pathname || '')
  const hidden = onPackageDetail || pathname === '/experience' || HIDDEN_PREFIXES.some((p) => pathname?.startsWith(p))

  useEffect(() => {
    if (hidden) return

    let disposed = false
    let raf = 0
    let applied = 0
    let sync: (() => void) | null = null

    const isEditing = () => {
      const el = document.activeElement
      if (!el || !(el instanceof HTMLElement)) return false
      const tag = el.tagName
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        el.isContentEditable
      )
    }

    const attach = () => {
      if (disposed) return
      const shell = shellRef.current
      if (!shell) return

      // Only lift above the virtual keyboard. Do NOT track browser chrome
      // (address bar / chin) — those visualViewport changes cause nav shake.
      sync = () => {
        cancelAnimationFrame(raf)
        raf = requestAnimationFrame(() => {
          const vv = window.visualViewport
          if (!vv || (vv.scale ?? 1) > 1.01 || !isEditing()) {
            if (applied !== 0) {
              applied = 0
              shell.style.removeProperty('transform')
            }
            return
          }
          const shift = Math.round(window.innerHeight - vv.height - vv.offsetTop)
          // Large threshold + hysteresis: ignore address-bar sized deltas
          const next = shift > 120 ? shift : 0
          if (Math.abs(next - applied) < 12) return
          applied = next
          shell.style.transform =
            next > 0 ? `translate3d(0, ${-next}px, 0)` : 'translate3d(0, 0, 0)'
        })
      }

      sync()
      window.visualViewport?.addEventListener('resize', sync)
      window.addEventListener('focusin', sync)
      window.addEventListener('focusout', sync)
      window.addEventListener('orientationchange', sync)
    }

    const start = window.requestAnimationFrame(attach)

    return () => {
      disposed = true
      window.cancelAnimationFrame(start)
      cancelAnimationFrame(raf)
      if (sync) {
        window.visualViewport?.removeEventListener('resize', sync)
        window.removeEventListener('focusin', sync)
        window.removeEventListener('focusout', sync)
        window.removeEventListener('orientationchange', sync)
      }
      shellRef.current?.style.removeProperty('transform')
    }
  }, [hidden])

  if (hidden) return null

  const accountHref = loggedIn ? '/profile' : '/auth/login'
  const accountLabel = loggedIn ? t('nav.profile') : t('nav.loginShort')

  const items = [
    {
      href: '/',
      label: t('nav.home'),
      icon: House,
      active: pathname === '/',
    },
    {
      href: '/packages',
      label: lang === 'ar' ? 'الباقات' : 'Packages',
      icon: Stack,
      active: pathname?.startsWith('/packages') || pathname?.startsWith('/experience'),
    },
    {
      href: accountHref,
      label: accountLabel,
      icon: UserCircle,
      active:
        pathname?.startsWith('/profile') ||
        pathname?.startsWith('/subscriptions') ||
        pathname?.startsWith('/auth'),
    },
  ]

  return (
    <>
      <div className={NAV_SPACE} aria-hidden />

      <div
        ref={shellRef}
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3.5 pb-[max(0.7rem,env(safe-area-inset-bottom,0px))] pt-1 md:hidden backface-hidden transform-[translate3d(0,0,0)]"
      >
        <nav
          dir={dir}
          aria-label={lang === 'ar' ? 'التنقل السفلي' : 'Bottom navigation'}
          className={cn(
            'pointer-events-auto mx-auto w-full max-w-md',
            'rounded-full border border-white/55',
            'bg-white/90 shadow-[0_12px_40px_-14px_rgba(31,26,23,0.38),0_2px_10px_-4px_rgba(31,26,23,0.12)]',
            'backdrop-blur-2xl backdrop-saturate-150',
            'ring-1 ring-black/[0.04]',
          )}
        >
          <ul className="grid h-[3.6rem] grid-cols-5 gap-0.5 p-1">
            {items.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.href} className="min-w-0">
                  <Link
                    href={item.href}
                    className={cn(
                      'relative flex h-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-full px-1',
                      'transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.94]',
                      item.active
                        ? 'text-brand-palm'
                        : 'text-brand-palm/75 hover:text-brand-palm',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'absolute inset-0 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        item.active
                          ? 'scale-100 bg-brand-palm/[0.09] opacity-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]'
                          : 'scale-90 bg-transparent opacity-0',
                      )}
                    />
                    <Icon
                      weight={item.active ? 'fill' : 'bold'}
                      className={cn(
                        'relative size-[1.35rem] shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        item.active && 'scale-105',
                      )}
                      aria-hidden
                    />
                    <span
                      className={cn(
                        'relative w-full whitespace-nowrap text-center text-[0.6875rem] max-[374px]:tracking-tight min-[375px]:text-xs leading-[1.35] transition-all duration-400',
                        item.active ? 'font-bold' : 'font-semibold',
                      )}
                    >
                      {item.label}
                    </span>
                  </Link>
                </li>
              )
            })}
            <li className="min-w-0">
              <Link
                href="/assistant"
                className={cn(
                  'relative flex h-full w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-full px-1 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.94]',
                  pathname?.startsWith('/assistant')
                    ? 'text-brand-palm'
                    : 'text-brand-palm/75 hover:text-brand-palm',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'absolute inset-0 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    pathname?.startsWith('/assistant')
                      ? 'scale-100 bg-brand-palm/[0.09] opacity-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]'
                      : 'scale-90 bg-transparent opacity-0',
                  )}
                />
                <ChatCircle
                  weight={pathname?.startsWith('/assistant') ? 'fill' : 'bold'}
                  className="relative size-[1.35rem] shrink-0"
                  aria-hidden
                />
                <span className="relative w-full whitespace-nowrap text-center text-[0.6875rem] max-[374px]:tracking-tight min-[375px]:text-xs font-semibold leading-[1.35]">
                  {lang === 'ar' ? 'المساعد' : 'Helper'}
                </span>
              </Link>
            </li>
            <li className="min-w-0">
              <Link
                href="/settings"
                className={cn(
                  'relative flex h-full w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-full px-1 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.94]',
                  pathname?.startsWith('/settings')
                    ? 'text-brand-palm'
                    : 'text-brand-palm/75 hover:text-brand-palm',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'absolute inset-0 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    pathname?.startsWith('/settings')
                      ? 'scale-100 bg-brand-palm/[0.09] opacity-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]'
                      : 'scale-90 bg-transparent opacity-0',
                  )}
                />
                <GearSix
                  weight={pathname?.startsWith('/settings') ? 'fill' : 'bold'}
                  className="relative size-[1.35rem] shrink-0"
                  aria-hidden
                />
                <span className="relative w-full whitespace-nowrap text-center text-[0.6875rem] max-[374px]:tracking-tight min-[375px]:text-xs font-semibold leading-[1.35]">
                  {lang === 'ar' ? 'الإعدادات' : 'Settings'}
                </span>
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </>
  )
}

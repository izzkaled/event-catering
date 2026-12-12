'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  CalendarDays,
  ClipboardList,
  CreditCard,
  FolderTree,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Users,
  X,
  ConciergeBell,
  Building2,
  ClipboardPenLine,
  Settings,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/brand-logo'
import { LanguageSwitcher } from '@/components/language-switcher'
import { useLanguage } from '@/components/language-provider'
import { authClient } from '@/lib/auth-client'

const nav = [
  { href: '/admin', key: 'admin.nav.dashboard' as const, icon: LayoutDashboard },
  { href: '/admin/orders', key: 'admin.nav.orders' as const, icon: ClipboardList },
  { href: '/admin/payments', key: 'admin.nav.payments' as const, icon: CreditCard },
  { href: '/admin/customers', key: 'admin.nav.customers' as const, icon: Users },
  { href: '/admin/packages', key: 'admin.nav.packages' as const, icon: Package },
  { href: '/admin/suppliers', key: 'admin.nav.suppliers' as const, icon: Building2 },
  {
    href: '/admin/supplier-applications',
    key: 'admin.nav.supplierApplications' as const,
    icon: ClipboardPenLine,
  },
  { href: '/admin/package-categories', key: 'admin.nav.categories' as const, icon: FolderTree },
  { href: '/admin/services', key: 'admin.nav.services' as const, icon: ConciergeBell },
  { href: '/admin/schedule', key: 'admin.nav.schedule' as const, icon: CalendarDays },
  { href: '/admin/settings', key: 'admin.nav.settings' as const, icon: Settings },
]

function isActive(pathname: string, href: string) {
  if (href === '/admin') return pathname === '/admin'
  return pathname === href || pathname.startsWith(href + '/')
}

export function AdminAppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const { t, tx, dir } = useLanguage()
  const current = nav.find((n) => isActive(pathname, n.href))

  const logout = async () => {
    await Promise.all([
      authClient.signOut().catch(() => null),
      fetch('/api/phone/logout', { method: 'POST' }).catch(() => null),
    ])
    window.location.href = '/'
  }

  const Nav = (
    <nav className="flex flex-col gap-1">
      {nav.map((item) => {
        const Icon = item.icon
        const active = isActive(pathname, item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                : 'text-sidebar-foreground hover:bg-sidebar-accent'
            }`}
          >
            <Icon className="size-4.5" />
            {t(item.key)}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="page-shell admin-dashboard flex min-h-screen bg-background" dir={dir}>
      <aside className="hidden w-full max-w-72 shrink-0 flex-col border-e border-sidebar-border bg-sidebar p-4 lg:flex">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2">
          <BrandLogo size="md" showText subtitle={tx('إدارة', 'Admin')} />
        </Link>
        {Nav}
        <div className="mt-auto flex flex-col gap-2 pt-4">
          <Button render={<Link href="/" />} nativeButton={false} variant="outline" className="w-full">
            <Home className="size-4" />
            {t('admin.backToSite')}
          </Button>
          <Button variant="outline" className="w-full" onClick={logout}>
            <LogOut className="size-4" />
            {t('admin.logout')}
          </Button>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={tx('إغلاق', 'Close')}
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 start-0 flex w-full max-w-[min(18rem,85vw)] flex-col border-e border-sidebar-border bg-sidebar p-4 shadow-xl">
            <div className="mb-6 flex items-center justify-between px-2">
              <BrandLogo size="md" showText subtitle={tx('إدارة', 'Admin')} />
              <button type="button" onClick={() => setOpen(false)} aria-label={tx('إغلاق', 'Close')}>
                <X className="size-5" />
              </button>
            </div>
            {Nav}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        <header className="flex h-14 min-w-0 items-center justify-between gap-2 border-b border-border px-3 sm:h-16 sm:px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label={tx('القائمة', 'Menu')}
              onClick={() => setOpen(true)}
              className="flex size-10 shrink-0 items-center justify-center rounded-lg sm:size-11 lg:hidden"
            >
              <Menu className="size-6" />
            </button>
            <h1 className="truncate text-base font-bold sm:text-lg">
              {current ? t(current.key) : t('admin.title')}
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher />
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="lg:hidden"
              aria-label={t('admin.logout')}
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">{t('admin.logout')}</span>
            </Button>
          </div>
        </header>
        <main className="min-w-0 flex-1 overflow-x-clip p-3 sm:p-4 lg:p-8">{children}</main>
      </div>
    </div>
  )
}


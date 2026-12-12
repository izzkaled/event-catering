'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2, Paintbrush, Type } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLanguage } from '@/components/language-provider'
import {
  ARABIC_FONTS,
  DEFAULT_SITE_THEME,
  ENGLISH_FONTS,
  arabicFontFamily,
  englishFontFamily,
  googleFontsCatalogHref,
  type ArabicFontId,
  type EnglishFontId,
  type SiteTheme,
} from '@/lib/site-theme-catalog'

const selectClass =
  'mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

export function SiteSettingsPanel() {
  const { t, tx, lang } = useLanguage()
  const [theme, setTheme] = useState<SiteTheme>(DEFAULT_SITE_THEME)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/settings')
      if (!res.ok) throw new Error('load')
      const data = (await res.json()) as { theme: SiteTheme }
      setTheme(data.theme)
    } catch {
      toast.error(t('admin.settings.loadError'))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    load()
  }, [load])

  // Load full font catalog only on this page (not sitewide).
  useEffect(() => {
    const href = googleFontsCatalogHref()
    const existing = document.querySelector<HTMLLinkElement>(`link[data-ec-font-catalog="1"]`)
    if (existing) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.dataset.ecFontCatalog = '1'
    document.head.appendChild(link)
  }, [])

  const save = async (next: SiteTheme) => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      })
      if (!res.ok) throw new Error('save')
      const data = (await res.json()) as { theme: SiteTheme }
      setTheme(data.theme)
      toast.success(t('admin.settings.saved'))
    } catch {
      toast.error(t('admin.settings.saveError'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        {tx('جاري التحميل...', 'Loading...')}
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <header className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{t('admin.settings.title')}</h2>
        <p className="text-sm text-muted-foreground">{t('admin.settings.subtitle')}</p>
      </header>

      {/* Option 1 — Fonts */}
      <section className="space-y-4 rounded-2xl border border-border/70 bg-card/40 p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Type className="size-5" />
          </span>
          <div>
            <h3 className="font-semibold">{t('admin.settings.fonts')}</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{t('admin.settings.fontsDesc')}</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="font-ar">{t('admin.settings.fontAr')}</Label>
            <select
              id="font-ar"
              className={selectClass}
              value={theme.fontAr}
              onChange={(e) =>
                setTheme((prev) => ({ ...prev, fontAr: e.target.value as ArabicFontId }))
              }
              style={{ fontFamily: arabicFontFamily(theme.fontAr) }}
            >
              {ARABIC_FONTS.map((f) => (
                <option key={f.id} value={f.id}>
                  {lang === 'ar' ? f.labelAr : f.labelEn}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="font-en">{t('admin.settings.fontEn')}</Label>
            <select
              id="font-en"
              className={selectClass}
              value={theme.fontEn}
              onChange={(e) =>
                setTheme((prev) => ({ ...prev, fontEn: e.target.value as EnglishFontId }))
              }
              style={{ fontFamily: englishFontFamily(theme.fontEn) }}
            >
              {ENGLISH_FONTS.map((f) => (
                <option key={f.id} value={f.id}>
                  {lang === 'ar' ? f.labelAr : f.labelEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          className="rounded-xl border border-dashed border-border px-4 py-5 text-center"
          style={{
            fontFamily: `${arabicFontFamily(theme.fontAr)}, ${englishFontFamily(theme.fontEn)}`,
          }}
        >
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {t('admin.settings.preview')}
          </p>
          <p className="mt-2 text-lg font-semibold">ضيافة المناسبات في عُمان</p>
          <p className="mt-1 text-sm text-muted-foreground">Event catering across Oman</p>
        </div>
      </section>

      {/* Option 2 — Background */}
      <section className="space-y-4 rounded-2xl border border-border/70 bg-card/40 p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Paintbrush className="size-5" />
          </span>
          <div>
            <h3 className="font-semibold">{t('admin.settings.background')}</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {t('admin.settings.backgroundDesc')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-[8rem]">
            <Label htmlFor="bg-color">{tx('اختر لوناً', 'Pick a color')}</Label>
            <Input
              id="bg-color"
              type="color"
              value={theme.background}
              onChange={(e) => setTheme((prev) => ({ ...prev, background: e.target.value }))}
              className="mt-1.5 h-12 w-full cursor-pointer p-1"
            />
          </div>
          <div className="min-w-[10rem] flex-1">
            <Label htmlFor="bg-hex">Hex</Label>
            <Input
              id="bg-hex"
              value={theme.background}
              onChange={(e) => setTheme((prev) => ({ ...prev, background: e.target.value }))}
              className="mt-1.5 font-mono uppercase"
              placeholder="#f7f1e7"
              maxLength={7}
            />
          </div>
        </div>

        <div
          className="overflow-hidden rounded-xl border border-border"
          style={{ background: theme.background }}
        >
          <div className="px-4 py-8 text-center">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              {t('admin.settings.preview')}
            </p>
            <p className="mt-2 font-semibold text-foreground">{tx('خلفية الموقع', 'Site background')}</p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => save(theme)} disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {t('admin.settings.saving')}
            </>
          ) : (
            t('admin.settings.save')
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={saving}
          onClick={() => setTheme(DEFAULT_SITE_THEME)}
        >
          {t('admin.settings.reset')}
        </Button>
      </div>
    </div>
  )
}

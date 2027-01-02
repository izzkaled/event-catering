'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { FlowSteps } from '@/components/packages/flow-steps'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useLanguage } from '@/components/language-provider'
import { LoginRequiredDialog } from '@/components/auth/login-required-dialog'
import { OmanPhoneInput } from '@/components/auth/oman-phone-input'
import { TurnstileWidget, isTurnstileConfigured } from '@/components/cloudflare/turnstile-widget'
import { normalizePhone } from '@/lib/auth/phone'
import { saveReturnTo } from '@/lib/auth/session-storage'
import { MUSCAT_AREAS, MUSCAT_AREAS_EN, PREFERRED_TIMES, PREFERRED_TIMES_EN } from '@/lib/constants'
import { CATALOG_SERVICES, getServiceById } from '@/lib/experience/catalog'
import {
  calculateExperiencePrice,
  formatOmr,
  formatServicePriceLabel,
  includedGuests,
  LOCATION_FEES,
  maxOrderGuests,
} from '@/lib/experience/pricing'
import { createEmptyDraft, getActiveDraftId, getDraft, saveDraft } from '@/lib/experience/save'
import { cardImage, guestRangeText, packageImage, packageName } from '@/lib/packages/display'
import { weekdayArFromIsoDate } from '@/lib/packages/semantics'
import type {
  CatalogService,
  ExperienceDraft,
  ExperiencePackage,
  OccasionType,
  ServiceCategory,
  VenueType,
} from '@/lib/experience/types'
import { cn } from '@/lib/utils'

type StepId = 'details' | 'services' | 'request'

const STEP_TITLES: Record<StepId, { ar: string; en: string }> = {
  details: { ar: 'متى وأين المناسبة؟', en: 'When and where is it?' },
  services: { ar: 'هل تريد إضافات؟', en: 'Any extras?' },
  request: { ar: 'راجع وأرسل الطلب', en: 'Review and send' },
}

/** Contact fields typed before the login detour; kept for this tab only. */
const CONTACT_KEY = 'event_order_contact'

type FieldErrors = Partial<Record<'guests' | 'date' | 'time' | 'area' | 'location' | 'name' | 'phone', string>>

function occasionFromPackage(pkg: ExperiencePackage): OccasionType {
  const order: OccasionType[] = [
    'government',
    'meeting',
    'corporate',
    'private',
    'celebration',
    'events',
    'wedding',
    'large',
    'other',
  ]
  for (const id of order) {
    if (pkg.occasion_types.includes(id)) return id
  }
  if (pkg.category === 'government') return 'government'
  if (pkg.category === 'corporate') return 'corporate'
  if (pkg.category === 'meeting') return 'meeting'
  return 'other'
}

const SERVICE_GROUPS: { id: ServiceCategory; ar: string; en: string }[] = [
  { id: 'food_beverage', ar: 'المشروبات والضيافة', en: 'Food & Beverage' },
  { id: 'setup', ar: 'التجهيز', en: 'Setup' },
  { id: 'staff', ar: 'الطاقم', en: 'Staff' },
  { id: 'additional', ar: 'خدمات إضافية', en: 'Additional Services' },
]

const VENUES: { id: VenueType; ar: string; en: string }[] = [
  { id: 'indoor', ar: 'مكان مغلق (بيت أو مكتب)', en: 'Indoors (home or office)' },
  { id: 'venue', ar: 'قاعة', en: 'Hall or venue' },
  { id: 'outdoor', ar: 'مكان مفتوح', en: 'Outdoors' },
]

type Props = {
  pkg: ExperiencePackage
  /** Live services from admin library (preferred). Falls back to static catalog. */
  services?: CatalogService[]
  initialDraftId?: string | null
  /** Guest count picked while browsing. */
  initialGuests?: number | null
}

export function ExperienceBuilder({ pkg, services, initialDraftId, initialGuests }: Props) {
  const { lang, t } = useLanguage()
  const router = useRouter()
  const searchParams = useSearchParams()
  const catalog = services?.length ? services : CATALOG_SERVICES
  const resolveService = (id: string) => catalog.find((s) => s.id === id) || getServiceById(id)
  const addonCatalog = catalog.filter(
    (s) => (pkg.addon_service_ids || []).includes(s.id) && !pkg.included_service_ids.includes(s.id),
  )
  // Most packages have no extras; an empty step only confuses people.
  const steps: StepId[] = addonCatalog.length ? ['details', 'services', 'request'] : ['details', 'request']
  const requestStep = steps.length - 1
  const [step, setStep] = useState(0)
  const [stepDir, setStepDir] = useState(1)
  const [draft, setDraft] = useState<ExperienceDraft>(() =>
    createEmptyDraft({
      packageId: pkg.id,
      packageSlug: pkg.slug,
      occasion: occasionFromPackage(pkg),
      guests: initialGuests || pkg.visits_per_week,
      venueType: 'indoor',
      selectedServiceIds: [...pkg.included_service_ids],
      budget: null,
    }),
  )
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactArea, setContactArea] = useState('')
  const [contactNotes, setContactNotes] = useState('')
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [loginDialogOpen, setLoginDialogOpen] = useState(false)
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null)
  const [errors, setErrors] = useState<FieldErrors>({})

  useEffect(() => {
    const draftId = initialDraftId || getActiveDraftId()
    if (!draftId) return
    const existing = getDraft(draftId)
    if (existing && existing.packageSlug === pkg.slug) {
      const allowed = new Set([...(pkg.included_service_ids || []), ...(pkg.addon_service_ids || [])])
      setDraft({
        ...existing,
        guests: initialGuests || existing.guests,
        venueType: existing.venueType || 'indoor',
        occasion: existing.occasion || occasionFromPackage(pkg),
        selectedServiceIds: existing.selectedServiceIds.filter((id) => allowed.has(id)),
        budget: null,
      })
    }
  }, [initialDraftId, pkg.slug])

  useEffect(() => {
    if (searchParams.get('request') === '1') setStep(requestStep)
  }, [searchParams, requestStep])

  // Restored before the profile request below resolves, so typed values win over saved ones.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(CONTACT_KEY)
      if (!raw) return
      sessionStorage.removeItem(CONTACT_KEY)
      const c = JSON.parse(raw) as Record<'name' | 'phone' | 'email' | 'area' | 'notes', string>
      setContactName((prev) => prev || c.name || '')
      setContactPhone((prev) => prev || c.phone || '')
      setContactEmail((prev) => prev || c.email || '')
      setContactArea((prev) => prev || c.area || '')
      setContactNotes((prev) => prev || c.notes || '')
    } catch {
      /* private mode or stale data */
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch('/api/profile', { credentials: 'include' })
      .then(async (res) => {
        if (cancelled) return
        setLoggedIn(res.ok)
        if (!res.ok) return
        const data = (await res.json()) as {
          user: {
            name: string | null
            phone: string | null
            email: string | null
            area: string | null
            address: string | null
          }
        }
        if (cancelled) return
        setContactName((prev) => prev || data.user.name || '')
        setContactPhone((prev) => prev || (data.user.phone || '').replace(/\D/g, '').replace(/^968/, '').slice(0, 8))
        setContactEmail((prev) => prev || data.user.email || '')
        setContactArea((prev) => prev || data.user.area || '')
        const address = data.user.address || ''
        if (address) setDraft((prev) => (prev.location ? prev : { ...prev, location: address }))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const price = useMemo(
    () =>
      calculateExperiencePrice({
        pkg,
        guests: draft.guests,
        selectedServiceIds: draft.selectedServiceIds,
        venueType: draft.venueType,
        servicesCatalog: catalog,
      }),
    [pkg, draft, catalog],
  )

  const update = (patch: Partial<ExperienceDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }))
  }

  const persist = () => {
    const saved = saveDraft({
      ...draft,
      packageId: pkg.id,
      packageSlug: pkg.slug,
    })
    setDraft(saved)
    void fetch('/api/experiences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: saved.id,
        package_id: pkg.id.startsWith('fallback-') ? null : pkg.id,
        payload: saved,
        estimated_total_omr: price.estimatedTotal,
      }),
    }).catch(() => {})
    return saved
  }

  const toggleService = (id: string) => {
    if (pkg.included_service_ids.includes(id)) return
    if (!(pkg.addon_service_ids || []).includes(id)) return
    update({
      selectedServiceIds: draft.selectedServiceIds.includes(id)
        ? draft.selectedServiceIds.filter((x) => x !== id)
        : [...draft.selectedServiceIds, id],
    })
  }

  const buildBrief = (experienceId: string) =>
    [
      `Experience ${experienceId}`,
      `Package: ${pkg.name_en} / ${pkg.name_ar}`,
      `Occasion: ${draft.occasion || occasionFromPackage(pkg)}`,
      `Guests: ${draft.guests}`,
      `Date: ${draft.date || '-'}`,
      `Time: ${draft.time || '-'}`,
      `Location: ${draft.location || '-'}`,
      `Venue: ${draft.venueType || '-'}`,
      `Services: ${draft.selectedServiceIds.join(', ')}`,
      `Estimated: ${price.estimatedTotal} OMR`,
      contactNotes.trim() ? `Customer notes: ${contactNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n')

  const goStep = (target: number) => {
    setStepDir(target >= step ? 1 : -1)
    setStep(target)
  }

  const checkDetails = (): FieldErrors => {
    const ar = lang === 'ar'
    const found: FieldErrors = {}
    if (!Number.isInteger(draft.guests) || draft.guests < 1 || draft.guests > maxOrderGuests(pkg)) {
      found.guests = ar
        ? `اكتب عددًا بين 1 و${maxOrderGuests(pkg)}`
        : `Enter a number between 1 and ${maxOrderGuests(pkg)}`
    }
    if (!draft.date) found.date = ar ? 'اختر تاريخ المناسبة' : 'Choose the date'
    if (!(PREFERRED_TIMES as readonly string[]).includes(draft.time)) {
      found.time = ar ? 'اختر الوقت' : 'Choose a time'
    }
    if (!contactArea) found.area = ar ? 'اختر المنطقة' : 'Choose the area'
    if (!draft.location.trim()) found.location = ar ? 'اكتب عنوان المكان' : 'Enter the address'
    return found
  }

  /** Shows errors next to their fields and moves to the first one. */
  const showErrors = (found: FieldErrors) => {
    setErrors(found)
    const first = Object.keys(found)[0]
    if (!first) return false
    window.setTimeout(() => {
      const el = document.getElementById(first)
      el?.focus({ preventScroll: true })
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 60)
    return true
  }

  const saveBeforeLogin = () => {
    persist()
    try {
      sessionStorage.setItem(
        CONTACT_KEY,
        JSON.stringify({
          name: contactName,
          phone: contactPhone,
          email: contactEmail,
          area: contactArea,
          notes: contactNotes,
        }),
      )
    } catch {
      /* private mode */
    }
  }

  const loginNow = () => {
    saveBeforeLogin()
    saveReturnTo(`/experience?package=${pkg.slug}${step === requestStep ? '&request=1' : ''}`)
    router.push('/auth/login')
  }

  const submitRequest = async () => {
    if (pkg.id.startsWith('fallback-')) {
      toast.error(
        lang === 'ar'
          ? 'هذه باقة تجريبية — اختر باقة من الكتالوج'
          : 'Demo package — pick a live package from the catalog',
      )
      router.push('/packages')
      return
    }
    const detailErrors = checkDetails()
    if (Object.keys(detailErrors).length) {
      goStep(0)
      showErrors(detailErrors)
      return
    }
    const address = draft.location.trim()
    const normalized = normalizePhone(contactPhone)
    const contactErrors: FieldErrors = {}
    if (!contactName.trim()) contactErrors.name = lang === 'ar' ? 'اكتب اسمك' : 'Enter your name'
    if (!normalized) contactErrors.phone = t('booking.invalidPhone')
    if (showErrors(contactErrors) || !normalized) return
    if (isTurnstileConfigured() && !turnstileToken) {
      toast.error(lang === 'ar' ? 'أكمل التحقق الأمني أولًا' : 'Complete the security check first')
      return
    }

    const profileRes = await fetch('/api/profile', { credentials: 'include' })
    if (!profileRes.ok) {
      saveBeforeLogin()
      saveReturnTo(`/experience?package=${pkg.slug}&request=1`)
      setLoginDialogOpen(true)
      return
    }

    const saved = persist()
    setSubmitting(true)
    try {
      await fetch('/api/profile', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName.trim(),
          phone: normalized,
          email: contactEmail.trim(),
          area: contactArea,
          address,
        }),
      }).catch(() => null)

      const res = await fetch('/api/orders', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: contactName.trim(),
          customer_phone: normalized,
          customer_email: contactEmail.trim() || null,
          customer_address: address,
          customer_area: contactArea,
          notes: buildBrief(saved.id),
          package_id: pkg.id,
          hours_per_visit: pkg.hours_per_visit,
          visits_per_week: draft.guests,
          visits_per_month: pkg.visits_per_month,
          selected_service_ids: draft.selectedServiceIds,
          venue_type: draft.venueType,
          /** Shown to the customer; the server recomputes and rejects a mismatch. */
          price_omr: String(price.estimatedTotal),
          start_date: draft.date,
          preferred_time: draft.time,
          preferred_days: [weekdayArFromIsoDate(draft.date)],
          turnstileToken,
        }),
      })

      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { error?: string; code?: string } | null
        if (err?.code === 'PRICE_CHANGED' && lang === 'ar') {
          throw new Error('تغيّر سعر الباقة. حدّث الصفحة وراجع السعر الجديد قبل الإرسال.')
        }
        throw new Error(err?.error || 'Failed')
      }
      const order = (await res.json()) as { order_number: string; confirmationPath?: string }
      toast.success(
        lang === 'ar' ? 'تم إرسال الطلب بنجاح' : 'Request submitted successfully',
      )
      router.push(
        order.confirmationPath ||
          `/booking/request-received?order=${encodeURIComponent(order.order_number)}`,
      )
    } catch (e) {
      toast.error(
        e instanceof Error
          ? e.message
          : lang === 'ar'
            ? 'فشل إرسال الطلب'
            : 'Failed to submit request',
      )
      setSubmitting(false)
    }
  }

  const next = () => {
    if (steps[step] === 'details' && showErrors(checkDetails())) return
    setErrors({})
    persist()
    goStep(Math.min(requestStep, step + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const back = () => {
    goStep(Math.max(0, step - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const isAr = lang === 'ar'
  const areas = isAr ? MUSCAT_AREAS : MUSCAT_AREAS_EN
  const times = isAr ? PREFERRED_TIMES : PREFERRED_TIMES_EN
  const today = new Date().toISOString().split('T')[0]
  const stepId = steps[step] ?? 'details'
  const areaLabel = areas[(MUSCAT_AREAS as readonly string[]).indexOf(contactArea)] || contactArea
  const timeLabel = times[(PREFERRED_TIMES as readonly string[]).indexOf(draft.time)] || draft.time
  const venueLabel = VENUES.find((v) => v.id === draft.venueType)?.[lang] || '—'
  const extras = draft.selectedServiceIds
    .filter((id) => !pkg.included_service_ids.includes(id))
    .map((id) => {
      const service = resolveService(id)
      return service ? (isAr ? service.name_ar : service.name_en) : id
    })
  const nextLabel = isAr ? 'التالي' : 'Next'
  const submitLabel = isAr ? 'إرسال الطلب' : 'Send request'
  const fieldClass = 'mt-1.5 h-12 text-base'
  const selectClass =
    'mt-1.5 flex h-12 w-full rounded-lg border border-input bg-background px-3 text-base aria-invalid:border-destructive'

  return (
    <div className="flow-stage site-container pb-32 pt-5 sm:py-8">
      <FlowSteps current="request" packageHref={`/packages/${pkg.slug}`} />

      <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-3">
        <span className="relative size-16 shrink-0 overflow-hidden rounded-xl">
          <Image src={cardImage(packageImage(pkg))} alt="" fill className="object-cover" sizes="64px" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-ios font-semibold leading-snug">{packageName(pkg, lang)}</p>
          <p className="text-sm text-[var(--ink-soft)]">
            {[isAr ? pkg.supplier_name_ar : pkg.supplier_name_en, isAr ? pkg.description_ar : pkg.description_en]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      </div>

      {loggedIn === false ? (
        <p className="mt-3 rounded-xl bg-brand-sand/20 px-4 py-3 text-sm leading-relaxed text-[var(--ink)]">
          {isAr
            ? 'ستحتاج تسجيل دخول سريع (Google أو البريد) قبل إرسال الطلب. ما تكتبه هنا يبقى محفوظًا. '
            : 'You will need a quick sign-in (Google or email) before sending. What you type here is kept. '}
          <button
            type="button"
            onClick={loginNow}
            className="font-semibold text-brand-palm underline underline-offset-4"
          >
            {isAr ? 'سجّل الدخول الآن' : 'Sign in now'}
          </button>
        </p>
      ) : null}

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div
          key={step}
          className={cn(
            'min-w-0 rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-6',
            stepDir >= 0 ? 'flow-swap-fwd' : 'flow-swap-back',
          )}
        >
          <p className="text-sm text-[var(--ink-muted)]">
            {isAr ? `الجزء ${step + 1} من ${steps.length}` : `Part ${step + 1} of ${steps.length}`}
          </p>
          <h1 className="mb-5 font-ios text-xl font-semibold tracking-tight sm:text-2xl">
            {STEP_TITLES[stepId][lang]}
          </h1>

          {stepId === 'details' && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="guests" label={isAr ? 'عدد الضيوف' : 'Guests'} error={errors.guests} className="sm:col-span-2">
                <Input
                  id="guests"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={maxOrderGuests(pkg)}
                  value={draft.guests || ''}
                  onChange={(e) => update({ guests: Number(e.target.value) || 0 })}
                  aria-invalid={Boolean(errors.guests)}
                  className={cn(fieldClass, 'max-w-40 font-semibold')}
                />
                <p className="mt-1.5 text-sm text-[var(--ink-soft)]">
                  {isAr ? 'الباقة تناسب ' : 'Fits '}
                  {guestRangeText(pkg.min_guests, pkg.max_guests, lang)}.{' '}
                  {pkg.per_guest_omr > 0
                    ? isAr
                      ? `كل ضيف بعد ${includedGuests(pkg)} يضيف ${formatOmr(pkg.per_guest_omr, lang)}.`
                      : `Each guest above ${includedGuests(pkg)} adds ${formatOmr(pkg.per_guest_omr, lang)}.`
                    : null}
                </p>
              </Field>
              <Field id="date" label={isAr ? 'التاريخ' : 'Date'} error={errors.date}>
                <Input
                  id="date"
                  type="date"
                  min={today}
                  value={draft.date}
                  onChange={(e) => update({ date: e.target.value })}
                  aria-invalid={Boolean(errors.date)}
                  className={fieldClass}
                />
              </Field>
              <Field id="time" label={isAr ? 'الوقت' : 'Time'} error={errors.time}>
                <select
                  id="time"
                  value={draft.time}
                  onChange={(e) => update({ time: e.target.value })}
                  aria-invalid={Boolean(errors.time)}
                  className={selectClass}
                >
                  <option value="">{isAr ? 'اختر الوقت' : 'Select time'}</option>
                  {PREFERRED_TIMES.map((arTime, i) => (
                    <option key={arTime} value={arTime}>
                      {times[i]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="area" label={isAr ? 'المنطقة' : 'Area'} error={errors.area}>
                <select
                  id="area"
                  value={contactArea}
                  onChange={(e) => setContactArea(e.target.value)}
                  aria-invalid={Boolean(errors.area)}
                  className={selectClass}
                >
                  <option value="">{isAr ? 'اختر المنطقة' : 'Select area'}</option>
                  {MUSCAT_AREAS.map((arArea, i) => (
                    <option key={arArea} value={arArea}>
                      {areas[i]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="location" label={isAr ? 'العنوان' : 'Address'} error={errors.location}>
                <Input
                  id="location"
                  value={draft.location}
                  onChange={(e) => update({ location: e.target.value })}
                  placeholder={isAr ? 'الشارع، المبنى أو اسم القاعة' : 'Street, building or hall name'}
                  aria-invalid={Boolean(errors.location)}
                  className={fieldClass}
                />
              </Field>
              <fieldset className="sm:col-span-2">
                <legend className="text-sm font-medium">{isAr ? 'نوع المكان' : 'Type of place'}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {VENUES.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => update({ venueType: v.id })}
                      aria-pressed={draft.venueType === v.id}
                      className={cn(
                        'min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold transition',
                        draft.venueType === v.id
                          ? 'border-brand-palm bg-brand-palm text-brand-cream'
                          : 'border-[var(--line)] hover:border-brand-palm/40',
                      )}
                    >
                      {v[lang]}
                      {LOCATION_FEES[v.id] ? ` + ${formatOmr(LOCATION_FEES[v.id], lang)}` : ''}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          {stepId === 'services' && (
            <div className="space-y-6">
              {SERVICE_GROUPS.map((group) => {
                const items = addonCatalog.filter((s) => s.category === group.id)
                if (!items.length) return null
                return (
                  <div key={group.id}>
                    <h2 className="mb-2 font-ios text-base font-semibold">{group[lang]}</h2>
                    <div className="flex flex-col gap-2">
                      {items.map((service) => {
                        const active = draft.selectedServiceIds.includes(service.id)
                        const description = isAr ? service.description_ar : service.description_en
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => toggleService(service.id)}
                            aria-pressed={active}
                            className={cn(
                              'flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-start transition',
                              active
                                ? 'border-brand-palm bg-brand-palm/5'
                                : 'border-[var(--line)] hover:border-brand-palm/40',
                            )}
                          >
                            <span className="min-w-0">
                              <span className="block font-semibold">{isAr ? service.name_ar : service.name_en}</span>
                              {description ? (
                                <span className="mt-0.5 block text-sm text-[var(--ink-soft)]">{description}</span>
                              ) : null}
                            </span>
                            <span className="shrink-0 text-end text-sm font-semibold text-brand-palm">
                              + {formatServicePriceLabel(service, draft.guests, lang)}
                              <span className="mt-0.5 block text-xs">
                                {active ? (isAr ? 'أضيفت' : 'Added') : isAr ? 'إضافة' : 'Add'}
                              </span>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {stepId === 'request' && (
            <div className="space-y-6">
              <div className="rounded-xl bg-secondary/40 p-4">
                <dl className="space-y-2 text-[0.95rem]">
                  <Row label={isAr ? 'الضيوف' : 'Guests'} value={String(draft.guests)} />
                  <Row
                    label={isAr ? 'الموعد' : 'When'}
                    value={[draft.date, timeLabel].filter(Boolean).join(' · ') || '—'}
                  />
                  <Row
                    label={isAr ? 'المكان' : 'Where'}
                    value={[areaLabel, draft.location, venueLabel].filter(Boolean).join(' · ')}
                  />
                  {extras.length ? <Row label={isAr ? 'إضافات' : 'Extras'} value={extras.join(' · ')} /> : null}
                </dl>
                <button
                  type="button"
                  onClick={() => goStep(0)}
                  className="mt-2 min-h-11 font-semibold text-brand-palm underline underline-offset-4"
                >
                  {isAr ? 'تعديل التفاصيل' : 'Edit details'}
                </button>
                <div className="mt-2 border-t border-[var(--line)] pt-4 lg:hidden">
                  <PricePanel price={price} lang={lang} />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="name" label={isAr ? 'اسمك أو اسم الجهة' : 'Your name or organization'} error={errors.name}>
                  <Input
                    id="name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    className={fieldClass}
                  />
                </Field>
                <div>
                  <OmanPhoneInput value={contactPhone} onChange={setContactPhone} label={t('booking.phone')} />
                  {errors.phone ? <p className="mt-1 text-sm text-destructive">{errors.phone}</p> : null}
                </div>
                <Field id="contact-email" label={t('booking.email')} className="sm:col-span-2">
                  <Input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className={fieldClass}
                  />
                </Field>
                <Field
                  id="contact-notes"
                  label={isAr ? 'ملاحظات (اختياري)' : 'Notes (optional)'}
                  className="sm:col-span-2"
                >
                  <Textarea
                    id="contact-notes"
                    value={contactNotes}
                    onChange={(e) => setContactNotes(e.target.value)}
                    placeholder={isAr ? 'حساسية من طعام، طلب خاص…' : 'Allergies, special requests…'}
                    className="mt-1.5 min-h-20 text-base"
                  />
                </Field>
              </div>
              {isTurnstileConfigured() && (
                <TurnstileWidget action="experience-request" onToken={setTurnstileToken} />
              )}
              <p className="rounded-xl bg-brand-sand/20 px-4 py-3 text-sm leading-relaxed">
                {isAr
                  ? 'لا تدفع الآن. نراجع الطلب مع الشركة ونؤكد لك السعر النهائي، ثم تدفع.'
                  : 'Nothing to pay now. We review the request with the company, confirm the final price, then you pay.'}
              </p>
            </div>
          )}

          {/* Tablets have neither the phone bar nor the side panel, so the total sits here */}
          <p className="mt-8 hidden items-baseline justify-between border-t border-[var(--line)] pt-5 md:flex lg:hidden">
            <span className="text-[var(--ink-soft)]">{isAr ? 'الإجمالي المتوقع' : 'Expected total'}</span>
            <span className="font-ios text-xl font-semibold tabular-nums text-brand-palm">
              {formatOmr(price.estimatedTotal, lang)}
            </span>
          </p>
          <div className="mt-4 lg:mt-8 hidden items-center justify-between gap-3 md:flex lg:border-t lg:border-[var(--line)] lg:pt-5">
            {step > 0 ? (
              <Button type="button" variant="ghost" disabled={submitting} onClick={back}>
                {isAr ? 'رجوع' : 'Back'}
              </Button>
            ) : (
              <span />
            )}
            <Button
              type="button"
              size="lg"
              onClick={stepId === 'request' ? submitRequest : next}
              disabled={submitting}
              className="min-w-40"
            >
              {submitting && <Loader2 className="size-4 animate-spin" />}
              {stepId === 'request' ? submitLabel : nextLabel}
            </Button>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-2xl border border-[var(--line)] bg-white p-5">
            <PricePanel price={price} lang={lang} />
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
              {isAr ? 'نؤكد لك السعر النهائي قبل الدفع.' : 'We confirm the final price before you pay.'}
            </p>
          </div>
        </aside>
      </div>

      {/* Phone order bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-white p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] md:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[var(--ink-soft)]">{isAr ? 'الإجمالي المتوقع' : 'Expected total'}</p>
            <p className="font-ios text-xl font-semibold tabular-nums text-brand-palm">
              {formatOmr(price.estimatedTotal, lang)}
            </p>
          </div>
          {step > 0 ? (
            <Button type="button" variant="outline" onClick={back} disabled={submitting} className="h-12">
              {isAr ? 'رجوع' : 'Back'}
            </Button>
          ) : null}
          <Button
            type="button"
            onClick={stepId === 'request' ? submitRequest : next}
            disabled={submitting}
            className="h-12 px-6"
          >
            {submitting && <Loader2 className="size-4 animate-spin" />}
            {stepId === 'request' ? submitLabel : nextLabel}
          </Button>
        </div>
      </div>

      <LoginRequiredDialog
        open={loginDialogOpen}
        onOpenChange={setLoginDialogOpen}
        returnTo={`/experience?package=${pkg.slug}&request=1`}
      />
    </div>
  )
}

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string
  label: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p role="alert" className="mt-1 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-[var(--ink-soft)]">{label}</dt>
      <dd className="text-end font-medium">{value}</dd>
    </div>
  )
}

function PricePanel({
  price,
  lang,
}: {
  price: ReturnType<typeof calculateExperiencePrice>
  lang: 'ar' | 'en'
}) {
  return (
    <div className="space-y-2 text-sm">
      <p className="font-ios text-base font-semibold">{lang === 'ar' ? 'ملخص السعر' : 'Price summary'}</p>
      <Line label={lang === 'ar' ? 'الباقة' : 'Package'} value={formatOmr(price.packageBase, lang)} />
      {price.guestsExtra > 0 && (
        <Line label={lang === 'ar' ? 'ضيوف إضافيون' : 'Extra guests'} value={`+ ${formatOmr(price.guestsExtra, lang)}`} />
      )}
      {price.services > 0 && (
        <Line label={lang === 'ar' ? 'خدمات إضافية' : 'Additional services'} value={`+ ${formatOmr(price.services, lang)}`} />
      )}
      {price.setup > 0 && (
        <Line label={lang === 'ar' ? 'التجهيز' : 'Setup'} value={`+ ${formatOmr(price.setup, lang)}`} />
      )}
      {price.staff > 0 && (
        <Line label={lang === 'ar' ? 'الطاقم' : 'Staff'} value={`+ ${formatOmr(price.staff, lang)}`} />
      )}
      {price.location > 0 && (
        <Line label={lang === 'ar' ? 'نوع المكان' : 'Type of place'} value={`+ ${formatOmr(price.location, lang)}`} />
      )}
      <div className="flex justify-between border-t border-border pt-2 font-ios text-lg font-semibold">
        <span>{lang === 'ar' ? 'الإجمالي المتوقع' : 'Expected total'}</span>
        <span className="text-primary">{formatOmr(price.estimatedTotal, lang)}</span>
      </div>
    </div>
  )
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-muted-foreground">
      <span>{label}</span>
      <span className="tabular-nums text-foreground">{value}</span>
    </div>
  )
}

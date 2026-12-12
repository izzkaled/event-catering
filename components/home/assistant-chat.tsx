'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { CalendarPlus, CreditCard, Loader2, MapPin, Package, Send } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Button } from '@/components/ui/button'
import { ChatActionChips, ChatMessageContent } from '@/components/home/chat-message-content'
import { cn } from '@/lib/utils'
import type { ChatAction } from '@/lib/chat/links'

type ChatMsg = { id: string; role: 'user' | 'assistant'; content: string; actions?: ChatAction[] }

const SUGGESTIONS_AR = [
  { label: 'الباقات', text: 'ما هي أحدث باقات الضيافة والأسعار؟ أرسل روابط الطلب', icon: Package },
  { label: 'المناطق', text: 'أين تغطون الخدمة في مسقط؟', icon: MapPin },
  { label: 'الطلب', text: 'كيف أطلب باقة ضيافة؟', icon: CalendarPlus },
  { label: 'طلباتي', text: 'وين أحصل طلباتي؟', icon: CreditCard },
] as const

const SUGGESTIONS_EN = [
  { label: 'Packages', text: 'What are the latest hospitality packages and prices? Include request links.', icon: Package },
  { label: 'Areas', text: 'Which areas in Muscat do you cover?', icon: MapPin },
  { label: 'Request', text: 'How do I request a hospitality package?', icon: CalendarPlus },
  { label: 'My requests', text: 'Where can I find my requests?', icon: CreditCard },
] as const

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function ChatbotLogo({ size = 56, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/images/brand/logo-mark.webp"
      alt=""
      width={size}
      height={size}
      className={cn('rounded-full object-cover ring-1 ring-brand-sand/30', className)}
      style={{ width: size, height: size }}
      priority={false}
    />
  )
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 px-0.5 py-0.5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 rounded-full bg-brand-sand"
          style={{
            animation: 'khousa-chat-dot 1.1s ease-in-out infinite',
            animationDelay: `${i * 0.16}s`,
          }}
        />
      ))}
    </span>
  )
}

export function AssistantChat() {
  const { lang, dir } = useLanguage()
  const ar = lang === 'ar'
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [pending, startTransition] = useTransition()
  const [busy, setBusy] = useState(false)
  const [customerName, setCustomerName] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const suggestions = ar ? SUGGESTIONS_AR : SUGGESTIONS_EN

  useEffect(() => {
    let cancelled = false
    fetch('/api/profile', { credentials: 'include' })
      .then(async (res) => {
        if (!res.ok) return null
        return (await res.json()) as { user?: { name?: string | null } }
      })
      .then((data) => {
        if (cancelled) return
        const full = data?.user?.name?.trim() || null
        const short = full ? full.split(/\s+/)[0] || full : null
        setCustomerName(short)
      })
      .catch(() => {
        if (!cancelled) setCustomerName(null)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: ar
          ? 'أهلاً بك في إيفنت كاترينج.\nأخبرني بنوع المناسبة وعدد الضيوف، وسأقترح لك الباقات المناسبة مع الأسعار وروابط الطلب.'
          : 'Welcome to Event Catering.\nTell me the occasion and guest count, and I will suggest matching packages with prices and request links.',
      },
    ])
    const t = window.setTimeout(() => inputRef.current?.focus(), 200)
    return () => window.clearTimeout(t)
  }, [ar])

  useEffect(() => {
    if (!customerName) return
    setMessages((prev) => {
      if (prev.length !== 1 || prev[0]?.id !== 'welcome') return prev
      return [
        {
          id: 'welcome',
          role: 'assistant',
          content: ar
            ? `أهلاً ${customerName}.\nأخبرني بنوع المناسبة وعدد الضيوف، وسأقترح لك الباقات المناسبة مع الأسعار وروابط الطلب.`
            : `Hi ${customerName}.\nTell me the occasion and guest count, and I will suggest matching packages with prices and request links.`,
        },
      ]
    })
  }, [customerName, ar])

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])

  async function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || busy) return

    const userMsg: ChatMsg = { id: newId(), role: 'user', content: trimmed }
    const nextHistory = [...messages, userMsg]
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, content: m.content }))

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setBusy(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          lang,
          history: nextHistory.slice(-8),
        }),
      })
      const data = (await res.json()) as {
        reply?: string
        customerName?: string | null
        actions?: ChatAction[]
      }
      if (data.customerName && !customerName) setCustomerName(data.customerName)
      const reply =
        data.reply ||
        (ar
          ? 'عذراً، تعذّر الرد الآن. جرّب مرة أخرى أو تواصل عبر واتساب.'
          : 'Sorry, I couldn’t reply just now. Try again or reach us on WhatsApp.')

      setMessages((prev) => [
        ...prev,
        { id: newId(), role: 'assistant', content: reply, actions: data.actions },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: newId(),
          role: 'assistant',
          content: ar ? 'حصل خلل بسيط في الاتصال. حاول مجدداً.' : 'A small connection hiccup. Please try again.',
        },
      ])
    } finally {
      setBusy(false)
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(() => {
      void send(input)
    })
  }

  return (
    <section
      dir={dir}
      aria-label={ar ? 'مساعد إيفنت' : 'Event Helper'}
      className="mx-auto flex h-[calc(100svh-5.4rem-env(safe-area-inset-bottom,0px))] w-full max-w-5xl flex-col overflow-hidden pt-[max(0.75rem,env(safe-area-inset-top,0px))] md:h-[calc(100svh-7.5rem)] md:px-4 md:py-4 md:pt-4"
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden border-[var(--line)] bg-white/80 shadow-[0_18px_44px_-30px_rgba(42,18,42,0.45)] md:rounded-[1.5rem] md:border">
        <div className="relative overflow-hidden bg-[linear-gradient(135deg,var(--brand-palm)_0%,#3a1c3a_55%,#5c2d4a_100%)] px-4 py-4 text-brand-cream sm:px-6 sm:py-5">
          <div className="pointer-events-none absolute -end-8 -top-10 size-36 rounded-full bg-brand-sand/20 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <div className="relative shrink-0">
              <ChatbotLogo size={52} className="ring-2 ring-brand-sand/55 shadow-lg" />
              <span className="absolute -bottom-0.5 -end-0.5 size-3 rounded-full border-2 border-brand-palm bg-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-extrabold tracking-tight sm:text-xl">
                {ar ? 'مساعد إيفنت' : 'Event Helper'}
              </h1>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-brand-sand/95 sm:text-sm">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                {customerName
                  ? ar
                    ? `مرحباً ${customerName} · متصل`
                    : `Hi ${customerName} · Online`
                  : ar
                    ? 'متصل الآن · باقات حية'
                    : 'Online · Live packages'}
              </p>
            </div>
            <Link
              href="/packages"
              className="hidden rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-brand-cream transition hover:bg-white/20 sm:inline-flex"
            >
              {ar ? 'الباقات' : 'Packages'}
            </Link>
          </div>
        </div>

        <div
          ref={listRef}
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--brand-sand)_12%,transparent),transparent_55%)] px-4 py-5 sm:px-6"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn(
                'flex max-w-[92%] gap-2 sm:max-w-[78%]',
                m.role === 'user' ? 'ms-auto flex-row-reverse' : 'me-auto',
              )}
            >
              {m.role === 'assistant' && (
                <ChatbotLogo size={32} className="mt-1 shrink-0 shadow-sm ring-1 ring-brand-sand/25" />
              )}
              <div
                className={cn(
                  'px-4 py-3 text-sm leading-relaxed sm:text-[0.95rem]',
                  m.role === 'user'
                    ? 'rounded-2xl rounded-be-md bg-brand-palm text-brand-cream shadow-md shadow-brand-palm/20'
                    : 'rounded-2xl rounded-bs-md border border-brand-sand/25 bg-card text-foreground shadow-sm',
                )}
              >
                <ChatMessageContent text={m.content} tone={m.role} />
                {m.role === 'assistant' && m.actions && m.actions.length > 0 && (
                  <ChatActionChips actions={m.actions} />
                )}
              </div>
            </div>
          ))}
          {busy && (
            <div className="me-auto flex items-center gap-2 rounded-2xl rounded-bs-md border border-brand-sand/25 bg-card px-4 py-3 shadow-sm">
              <ChatbotLogo size={24} />
              <TypingDots />
            </div>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto border-t border-brand-sand/15 bg-brand-cream/80 px-4 py-3 [-ms-overflow-style:none] [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden">
          {suggestions.map((s) => {
            const Icon = s.icon
            return (
              <button
                key={s.label}
                type="button"
                disabled={busy}
                onClick={() => void send(s.text)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand-sand/35 bg-white px-3 py-2 text-xs font-semibold text-brand-palm shadow-sm transition hover:border-brand-sand/60 hover:bg-brand-sand/15 disabled:opacity-50"
              >
                <Icon className="size-3.5 text-brand-terracotta" />
                {s.label}
              </button>
            )
          })}
        </div>

        <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-brand-sand/20 bg-card px-4 py-3 sm:px-6 sm:py-4">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={busy}
            placeholder={ar ? 'اكتب سؤالك...' : 'Ask anything...'}
            className="min-w-0 flex-1 rounded-2xl border border-brand-sand/30 bg-background px-4 py-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-brand-sand focus:ring-2 focus:ring-brand-sand/30"
            maxLength={500}
          />
          <Button
            type="submit"
            size="sm"
            disabled={busy || !input.trim() || pending}
            className="size-12 shrink-0 rounded-2xl bg-brand-palm p-0 text-brand-cream shadow-md shadow-brand-palm/25 hover:bg-brand-palm/90 disabled:opacity-40"
            aria-label={ar ? 'إرسال' : 'Send'}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          </Button>
        </form>
      </div>
    </section>
  )
}

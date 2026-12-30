import { NextResponse } from 'next/server'
import { getClientIp, limitRequest } from '@/lib/auth/rate-limit'
import { getSessionUser } from '@/lib/auth/get-session-user'
import { generateWithGemini } from '@/lib/gemini'
import { fallbackChatReply } from '@/lib/chat/fallback'
import { buildChatSiteContext, formatContextForPrompt } from '@/lib/chat/site-context'
import { extractChatActions, enrichReplyWithPackageLinks } from '@/lib/chat/links'

export const dynamic = 'force-dynamic'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

const MAX_HISTORY = 8
const MAX_MESSAGE_LEN = 500

function firstName(full: string | null | undefined): string | null {
  const n = full?.trim()
  if (!n) return null
  return n.split(/\s+/)[0] || n
}

function buildSystemPrompt(lang: 'ar' | 'en', catalog: string, customerName: string | null) {
  const nameLine = customerName
    ? `The customer is logged in. Their registered name is "${customerName}". Address them by this name naturally. Do NOT invent other personal details.`
    : 'The customer is a guest (not logged in). Do not invent a name for them.'

  return `You are "مساعد إيفنت كاترينج" / "Event Catering Assistant" — a warm, precise assistant for Event Catering (إيفنت كاترينج), Oman hospitality packages.

Personality: clear, helpful, never pushy. Answer the question first in one or two sentences, then give only the matching details.
Language: reply in ${lang === 'ar' ? 'clear natural Arabic' : 'clear natural English'}.
Customer: ${nameLine}

Answer quality:
- Use company name, guest range, and starting price from LIVE CATALOG when recommending a package.
- If the guest asks for a company, occasion, budget, or guest count, filter to matching packages only. Show at most 4.
- If the request is vague, ask one short question about occasion, guest count, or company, and still offer the packages link.
- Explain the path when asked how to order: pick a package, check the details, then add date and location and send the request. Payment comes after the final price is confirmed.
- Say prices are starting prices in OMR and the final amount depends on guests and extras.
- Do not repeat the whole catalog. Do not invent availability, staff, or inclusions that are not in the catalog.
- If nothing matches, say so and suggest the closest packages or [ساعدني في الاختيار](/experience/find).
- End with 1-3 useful links.

LINK RULES (critical):
- Always guide with clickable markdown links: [label](/path)
- When recommending a specific package, include its PACKAGE_LINK, e.g. [خصص هذه التجربة](/packages/slug)
- Prefer customize: [صمّم تجربتك](/experience?package=slug)
- Never use old paths like /#packages or /booking?package=UUID for browsing packages
- "my requests" / طلباتي → [/subscriptions](/subscriptions)
- profile / حسابي → [/profile](/profile)
- login → [/auth/login](/auth/login) (Google or email OTP — no password)
- all packages → [/packages](/packages)
- find experience → [/experience/find](/experience/find)
- WhatsApp → use the WhatsApp URL from the catalog
- Never invent URLs. Only use paths from LIVE CATALOG.
- Prefer 1-3 clear links at the end of helpful answers.

Other rules:
- ONLY use facts from LIVE CATALOG. Do not invent packages, prices, or areas.
- Never ask for card numbers, OTP, or passwords.
- Keep answers under ~140 words unless listing packages.

LIVE CATALOG:
${catalog}`
}

export async function POST(req: Request) {
  const ip = getClientIp(req)
  if (!(await limitRequest(`chat:${ip}`, 'chat'))) {
    return NextResponse.json(
      { error: 'too_many_requests', reply: 'لحظة من فضلك — حاول بعد قليل' },
      { status: 429 },
    )
  }

  let body: { message?: unknown; lang?: unknown; history?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  const message = typeof body.message === 'string' ? body.message.trim() : ''
  if (!message || message.length > MAX_MESSAGE_LEN) {
    return NextResponse.json({ error: 'invalid_message' }, { status: 400 })
  }

  const lang: 'ar' | 'en' = body.lang === 'en' ? 'en' : 'ar'
  const history = Array.isArray(body.history)
    ? (body.history as ChatMessage[])
        .filter(
          (m) =>
            m &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.content === 'string' &&
            m.content.trim().length > 0,
        )
        .slice(-MAX_HISTORY)
        .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_MESSAGE_LEN) }))
    : []

  const session = await getSessionUser().catch(() => null)
  const customerName = firstName(session?.name) || session?.name?.trim() || null

  const ctx = await buildChatSiteContext()
  const catalog = formatContextForPrompt(ctx)

  const historyBlock = history
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n')

  const prompt = `${buildSystemPrompt(lang, catalog, customerName)}

Conversation so far:
${historyBlock || '(new chat)'}

User: ${message}
Assistant:`

  try {
    const text = await generateWithGemini(prompt)
    let reply = text.trim().replace(/^Assistant:\s*/i, '')
    if (!reply) throw new Error('empty')
    reply = enrichReplyWithPackageLinks(reply, ctx, lang)
    const actions = extractChatActions(reply)
    return NextResponse.json({
      reply,
      actions,
      source: 'ai',
      packageCount: ctx.packages.length,
      customerName,
    })
  } catch (err) {
    console.error('[chat]', err instanceof Error ? err.message : err)
    const reply = fallbackChatReply(message, lang, ctx, customerName)
    const actions = extractChatActions(reply)
    return NextResponse.json({
      reply,
      actions,
      source: 'fallback',
      packageCount: ctx.packages.length,
      customerName,
    })
  }
}

import type { ChatSiteContext } from '@/lib/chat/site-context'

function normalize(s: string) {
  return s.toLowerCase().trim()
}

function greet(name: string | null | undefined, ar: boolean) {
  const n = name?.trim()
  if (!n) return ar ? 'أهلاً بك' : 'Welcome'
  return ar ? `أهلاً ${n}` : `Hi ${n}`
}

function md(label: string, href: string) {
  return `[${label}](${href})`
}

function guestCount(q: string) {
  const match = q.match(/(\d{1,3})\s*(ضيف|ضيوف|شخص|أشخاص|guest|guests|people)?/)
  if (!match) return null
  const n = Number(match[1])
  return n >= 5 && n <= 500 ? n : null
}

function matchesQuery(pkg: ChatSiteContext['packages'][number], q: string) {
  const hay = `${pkg.name_ar} ${pkg.name_en} ${pkg.supplier_ar} ${pkg.supplier_en} ${pkg.category} ${pkg.summary_ar} ${pkg.summary_en}`.toLowerCase()
  const tokens = q.split(/\s+/).filter((token) => token.length >= 3)
  return tokens.some((token) => hay.includes(token))
}

function pickPackages(q: string, ctx: ChatSiteContext) {
  const guests = guestCount(q)
  let list = [...ctx.packages]
  const named = list.filter((pkg) => matchesQuery(pkg, q))
  if (named.length) list = named
  if (guests) {
    const fit = list.filter((pkg) => pkg.min_guests <= guests && pkg.max_guests >= guests)
    if (fit.length) list = fit
  }
  return list
    .sort((a, b) => Number(b.popular) - Number(a.popular) || Number(a.price_omr) - Number(b.price_omr))
    .slice(0, 4)
}

/** Lightweight answers when Gemini is unavailable — still uses live package data + links. */
export function fallbackChatReply(
  message: string,
  lang: 'ar' | 'en',
  ctx: ChatSiteContext,
  customerName?: string | null,
): string {
  const q = normalize(message)
  const ar = lang === 'ar'
  const hi = greet(customerName, ar)

  const wantsPackages =
    /باق|سعر|اسعار|أسعار|package|price|cost|كم|عرض|ضياف|cater|ضيف|ضيوف|guest|شركة|ديم|جوهرة|بوفيه/.test(q) &&
    !/طلباتي|subscriptions|my request|my order/.test(q)
  const wantsMySubs = /اشتراكاتي|subscriptions|طلباتي|my order|my request|حسابي|profile|بروفايل/.test(q)
  const wantsAreas = /منطق|مساح|أين|اين|area|muscat|مسقط|تغط|خدم/.test(q)
  const wantsBook = /حجز|احجز|book|ابدأ|ابدا|order|طلب|اطلب|صمّم|صمم|تجرب|كيف/.test(q)
  const wantsPay = /دفع|بطاقة|تحويل|pay|card|bank|ابل|apple/.test(q)
  const wantsWhatsapp = /واتس|whatsapp|تواصل|كلم|اتصل|انستا|instagram/.test(q)
  const wantsLogin = /دخول|login|تسجيل|otp|رمز/.test(q)

  if (wantsMySubs) {
    return ar
      ? `${hi}\nطلباتك موجودة في صفحة طلباتي، ويمكنك متابعتها بعد تسجيل الدخول.\n${md('طلباتي', ctx.subscriptions_url)}\n${md('حسابي', ctx.profile_url)}`
      : `${hi}\nYour requests are on the requests page after you sign in.\n${md('My requests', ctx.subscriptions_url)}\n${md('My profile', ctx.profile_url)}`
  }

  if (wantsLogin) {
    return ar
      ? `${hi}\nالدخول يتم عبر Google أو البريد ورمز التحقق، بدون كلمة مرور.\n${md('تسجيل الدخول', ctx.login_url)}`
      : `${hi}\nSign in with Google or email and a verification code. No password is needed.\n${md('Log in', ctx.login_url)}`
  }

  if (wantsWhatsapp) {
    return ar
      ? `${hi}\nيمكنك مراسلتنا مباشرة على واتساب، أو متابعة اختيار الباقة من الموقع.\n${md('واتساب إيفنت كاترينج', ctx.whatsapp_url)}\n${md('الباقات', ctx.packages_url)}`
      : `${hi}\nYou can message us on WhatsApp, or continue choosing a package on the site.\n${md('Event Catering WhatsApp', ctx.whatsapp_url)}\n${md('Packages', ctx.packages_url)}`
  }

  if (wantsAreas) {
    const areas = ar ? ctx.areas_ar.join('، ') : ctx.areas_en.join(', ')
    return ar
      ? `${hi}\nنغطي مسقط والمناطق التالية:\n${areas}\nإذا كانت مناسبتك خارج هذه القائمة، راسلنا على واتساب للتأكيد.\n${md('عرض الباقات', ctx.packages_url)} · ${md('ساعدني في الاختيار', ctx.find_url)}`
      : `${hi}\nWe cover Muscat and these areas:\n${areas}\nIf your venue is outside this list, message us on WhatsApp to confirm.\n${md('View packages', ctx.packages_url)} · ${md('Help me choose', ctx.find_url)}`
  }

  if (wantsPay) {
    return ar
      ? `${hi}\nالدفع يكون بعد تأكيد العرض: بطاقة أو Apple Pay، أو تحويل بنكي. لا ترسل بيانات البطاقة في المحادثة.\n${md('استكشف الباقات', ctx.packages_url)}`
      : `${hi}\nPayment happens after the quote is confirmed: card, Apple Pay, or bank transfer. Do not send card details in chat.\n${md('Explore packages', ctx.packages_url)}`
  }

  if (wantsBook && /كيف|how/.test(q)) {
    return ar
      ? `${hi}\nالطلب ثلاث خطوات: اختر الباقة، راجع ما تشمله وسعرها، ثم اكتب الموعد والموقع وأرسل الطلب. الدفع بعد تأكيد السعر النهائي.\n${md('شاهد الباقات', ctx.packages_url)} · ${md('ساعدني في الاختيار', ctx.find_url)}`
      : `${hi}\nOrdering takes three steps: pick a package, check what it includes and costs, then add the date and location and send the request. You pay after the final price is confirmed.\n${md('See packages', ctx.packages_url)} · ${md('Help me choose', ctx.find_url)}`
  }

  if (wantsBook || wantsPackages) {
    if (!ctx.packages.length) {
      return ar
        ? `${hi}\nالباقات تُحدَّث الآن. يمكنني مساعدتك عبر واتساب حتى تظهر القائمة.\n${md('تواصل واتساب', ctx.whatsapp_url)}`
        : `${hi}\nPackages are being updated. WhatsApp us and we will help until the list is ready.\n${md('WhatsApp us', ctx.whatsapp_url)}`
    }

    const top = pickPackages(q, ctx)
    const guests = guestCount(q)
    const list = top
      .map((p) => {
        const name = ar ? p.name_ar : p.name_en
        const company = ar ? p.supplier_ar : p.supplier_en
        const pop = p.popular ? (ar ? ' · الأكثر اختيارًا' : ' · popular') : ''
        const label = ar ? 'خصص هذه التجربة' : 'Customize this experience'
        return ar
          ? `• ${name}${pop}\n  ${company} · ${p.min_guests}–${p.max_guests} ضيف · يبدأ من ${p.price_omr} ر.ع\n  ${md(label, p.customize_url)}`
          : `• ${name}${pop}\n  ${company} · ${p.min_guests}–${p.max_guests} guests · from ${p.price_omr} OMR\n  ${md(label, p.customize_url)}`
      })
      .join('\n\n')

    const intro = ar
      ? guests
        ? `${hi}\nهذه أنسب الباقات لحوالي ${guests} ضيف. الأسعار تبدأ من المبلغ المذكور وتتغير حسب العدد والإضافات.`
        : `${hi}\nهذه باقات مناسبة للبدء. الأسعار تبدأ من المبلغ المذكور، ويمكنك تخصيص كل باقة حسب مناسبتك.`
      : guests
        ? `${hi}\nThese packages fit about ${guests} guests. Prices start from the amount shown and change with guest count and extras.`
        : `${hi}\nThese packages are a good place to start. Prices start from the amount shown, and each package can be customized.`

    return ar
      ? `${intro}\n\n${list}\n\n${md('كل الباقات', ctx.packages_url)} · ${md('ساعدني في الاختيار', ctx.find_url)}`
      : `${intro}\n\n${list}\n\n${md('All packages', ctx.packages_url)} · ${md('Help me choose', ctx.find_url)}`
  }

  return ar
    ? `${hi}\nأقدر أساعدك باختيار الباقة، مقارنة الشركات، معرفة المناطق، أو متابعة طلبك.\nأخبرني بنوع المناسبة وعدد الضيوف إن أحببت.\n\n${md('الباقات', ctx.packages_url)} · ${md('ساعدني في الاختيار', ctx.find_url)} · ${md('طلباتي', ctx.subscriptions_url)}`
    : `${hi}\nI can help you choose a package, compare companies, check service areas, or follow a request.\nTell me the occasion and guest count if you like.\n\n${md('Packages', ctx.packages_url)} · ${md('Help me choose', ctx.find_url)} · ${md('My requests', ctx.subscriptions_url)}`
}

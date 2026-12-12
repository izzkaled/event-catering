import { revalidatePath, revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { verifyAdmin } from '@/lib/admin-auth'
import {
  ARABIC_FONTS,
  ENGLISH_FONTS,
  getSiteThemeFresh,
  isArabicFontId,
  isEnglishFontId,
  normalizeHexColor,
  saveSiteTheme,
  type SiteTheme,
} from '@/lib/site-theme'

export const dynamic = 'force-dynamic'

export async function GET() {
  const unauthorized = await verifyAdmin()
  if (unauthorized) return unauthorized

  try {
    const theme = await getSiteThemeFresh()
    return NextResponse.json({
      theme,
      fonts: { ar: ARABIC_FONTS, en: ENGLISH_FONTS },
    })
  } catch (error) {
    console.error('GET /api/admin/settings:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  const unauthorized = await verifyAdmin()
  if (unauthorized) return unauthorized

  try {
    const body = (await request.json()) as Partial<SiteTheme>
    const patch: Partial<SiteTheme> = {}

    if (body.fontAr !== undefined) {
      if (!isArabicFontId(String(body.fontAr))) {
        return NextResponse.json({ error: 'Invalid Arabic font' }, { status: 400 })
      }
      patch.fontAr = body.fontAr
    }
    if (body.fontEn !== undefined) {
      if (!isEnglishFontId(String(body.fontEn))) {
        return NextResponse.json({ error: 'Invalid English font' }, { status: 400 })
      }
      patch.fontEn = body.fontEn
    }
    if (body.background !== undefined) {
      const bg = normalizeHexColor(String(body.background), '')
      if (!bg) {
        return NextResponse.json({ error: 'Invalid background color' }, { status: 400 })
      }
      patch.background = bg
    }

    const theme = await saveSiteTheme(patch)
    revalidateTag('site-theme', 'max')
    revalidatePath('/', 'layout')
    return NextResponse.json({ theme })
  } catch (error) {
    console.error('PATCH /api/admin/settings:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

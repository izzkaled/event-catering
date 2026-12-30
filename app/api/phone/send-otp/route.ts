import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { otpCodes } from '@/lib/db/schema'
import { normalizePhone } from '@/lib/auth/phone'
import { generateOtpCode, hashOtp, OTP_TTL_MS } from '@/lib/auth/otp'
import { isPhoneLoginEnabled } from '@/lib/auth/phone-login'
import { sendOtpSms, usesTwilioVerify } from '@/lib/auth/sms'
import { checkRateLimit, getClientIp } from '@/lib/auth/rate-limit'
import { requireTurnstile } from '@/lib/cloudflare/turnstile'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  if (!isPhoneLoginEnabled()) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const ip = getClientIp(req)
  if (!(await checkRateLimit(`phone-send:${ip}`))) {
    return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 })
  }

  const body = (await req.json().catch(() => null)) as {
    phone?: string
    turnstileToken?: string
  } | null

  const turnstileDenied = await requireTurnstile(req, body?.turnstileToken)
  if (turnstileDenied) return turnstileDenied
  const phone = normalizePhone(body?.phone || '')
  if (!phone) {
    return NextResponse.json(
      { error: 'Invalid Oman mobile. Use 8 digits starting with 7 or 9 (+968).' },
      { status: 400 },
    )
  }

  if (!(await checkRateLimit(`phone-send:${phone}`))) {
    return NextResponse.json({ error: 'Too many attempts for this number.' }, { status: 429 })
  }

  try {
    if (usesTwilioVerify()) {
      // Twilio generates and SMS-delivers the code to the user's phone
      const result = await sendOtpSms(phone)
      // Do not clear rate limits after success — prevents SMS bombing.
      console.info(`[phone OTP] SMS sent via Twilio Verify to ${phone}`)
      return NextResponse.json({
        success: true,
        phone,
        channel: result.channel,
        provider: result.provider,
        expiresIn: OTP_TTL_MS / 1000,
      })
    }

    // Messages API path: we generate the code and SMS it
    const code = generateOtpCode()
    // One live code per phone, so asking for more codes never adds guesses.
    await db.delete(otpCodes).where(eq(otpCodes.phone, phone))
    const [otp] = await db
      .insert(otpCodes)
      .values({
        phone,
        code_hash: hashOtp(code),
        expires_at: new Date(Date.now() + OTP_TTL_MS),
        attempts: 0,
      })
      .returning({ id: otpCodes.id })

    let result: Awaited<ReturnType<typeof sendOtpSms>>
    try {
      result = await sendOtpSms(phone, code)
    } catch (smsError) {
      // Undelivered code must not stay valid.
      await db.delete(otpCodes).where(eq(otpCodes.id, otp.id))
      throw smsError
    }
    console.info(`[phone OTP] SMS sent via Messages API to ${phone}`)

    return NextResponse.json({
      success: true,
      phone,
      channel: result.channel,
      provider: result.provider,
      expiresIn: OTP_TTL_MS / 1000,
    })
  } catch (e) {
    console.error('[phone send-otp]', e)
    return NextResponse.json(
      { error: 'Failed to send SMS. Please try again later.' },
      { status: 500 },
    )
  }
}

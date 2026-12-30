import { and, eq, ne, notInArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { admin_notifications, orders } from '@/lib/db/schema'
import { calcCommissionBreakdown } from '@/lib/constants'
import { getPaymobCurrency, omrToPaymobAmount } from '@/lib/paymob/client'
import { triggerOrderConfirmation } from '@/lib/security/trigger-confirmation'
import type { PaymentChannel } from '@/lib/paymob/payment-channel'

/** States where the money already arrived: a repeated callback must never reopen or overwrite them. */
export const SETTLED_PAYMENT_STATUSES = ['paid', 'refunded', 'partially_refunded']

/** Record a payment that needs a person to look at it. Skips repeats caused by webhook retries. */
async function flagPaymentForReview(message: string, orderId: string | null) {
  const [existing] = await db
    .select({ id: admin_notifications.id })
    .from(admin_notifications)
    .where(eq(admin_notifications.message, message))
    .limit(1)
  if (!existing) await db.insert(admin_notifications).values({ order_id: orderId, message })
}

/** Mark order paid after successful Paymob payment. Idempotent. Throws only on retryable errors. */
export async function fulfillPaymobOrder(opts: {
  orderId?: string
  orderNumber?: string
  transactionId: string
  /** Amount actually paid, in Paymob minor units, from the HMAC-signed callback. */
  amountMinor: number
  currency: string
  intentionId?: string | null
  paymentChannel?: PaymentChannel | null
  cardLast4?: string | null
}): Promise<{ ok: true; orderNumber: string } | { ok: false; reason: string }> {
  const [order] = opts.orderId
    ? await db.select().from(orders).where(eq(orders.id, opts.orderId)).limit(1)
    : opts.orderNumber
      ? await db
          .select()
          .from(orders)
          .where(eq(orders.order_number, opts.orderNumber))
          .limit(1)
      : []

  if (!order) {
    await flagPaymentForReview(
      `⚠️ دفعة Paymob بدون طلب مطابق (${opts.orderNumber ?? opts.orderId ?? '-'}) — العملية ${opts.transactionId}`,
      null,
    )
    return { ok: false, reason: 'Order not found' }
  }

  // The order number in the callback is not covered by Paymob's HMAC, so one real payment
  // must not be able to settle a second order.
  const [reused] = await db
    .select({ order_number: orders.order_number })
    .from(orders)
    .where(and(eq(orders.paymob_transaction_id, opts.transactionId), ne(orders.id, order.id)))
    .limit(1)
  if (reused) {
    await flagPaymentForReview(
      `⚠️ عملية Paymob ${opts.transactionId} مستخدمة في الطلب ${reused.order_number} — لم يتم اعتمادها للطلب ${order.order_number}`,
      order.id,
    )
    return { ok: false, reason: 'Transaction already used for another order' }
  }

  const channel = opts.paymentChannel || order.payment_channel || 'paymob'
  const last4 = opts.cardLast4 ?? order.payment_card_last4
  const price = Number.parseFloat(order.price_omr) || 0
  const breakdown = calcCommissionBreakdown(price, channel)
  const channelNote =
    channel === 'apple_pay'
      ? 'Apple Pay'
      : channel === 'visa'
        ? 'Visa'
        : channel === 'mastercard'
          ? 'Mastercard'
          : last4
            ? `Card •••• ${last4}`
            : 'Paymob'

  if (order.payment_status === 'paid') {
    // Backfill channel details / refine commission if webhook arrives with richer data
    if ((!order.payment_channel || order.payment_channel === 'paymob') && opts.paymentChannel) {
      await db
        .update(orders)
        .set({
          payment_channel: opts.paymentChannel,
          payment_card_last4: last4,
          commission_omr: breakdown.total.toFixed(2),
          net_revenue_omr: breakdown.net.toFixed(2),
          updated_at: new Date(),
        })
        .where(eq(orders.id, order.id))
    }
    return { ok: true, orderNumber: order.order_number }
  }
  if (SETTLED_PAYMENT_STATUSES.includes(order.payment_status)) {
    return { ok: true, orderNumber: order.order_number }
  }

  const expectedMinor = omrToPaymobAmount(order.price_omr)
  if (
    expectedMinor <= 0 ||
    opts.amountMinor !== expectedMinor ||
    opts.currency.toUpperCase() !== getPaymobCurrency()
  ) {
    await flagPaymentForReview(
      `⚠️ مبلغ Paymob لا يطابق الطلب ${order.order_number}: المدفوع ${opts.amountMinor} ${opts.currency} والمطلوب ${expectedMinor} ${getPaymobCurrency()} (بأصغر وحدة) — العملية ${opts.transactionId}`,
      order.id,
    )
    return { ok: false, reason: 'Amount mismatch' }
  }

  const wasCancelled = order.status === 'cancelled'
  const [updated] = await db
    .update(orders)
    .set({
      payment_status: 'paid',
      payment_method: 'paymob',
      payment_channel: channel,
      payment_card_last4: last4,
      commission_omr: breakdown.total.toFixed(2),
      net_revenue_omr: breakdown.net.toFixed(2),
      paymob_transaction_id: opts.transactionId,
      paymob_intention_id: opts.intentionId ?? order.paymob_intention_id,
      payment_reference: opts.transactionId,
      paid_at: new Date(),
      // Money for a cancelled order is recorded, but only an admin may reopen the order.
      ...(wasCancelled ? {} : { status: 'confirmed' }),
      updated_at: new Date(),
    })
    .where(
      and(eq(orders.id, order.id), notInArray(orders.payment_status, SETTLED_PAYMENT_STATUSES)),
    )
    .returning({ id: orders.id })
  // Another copy of the same callback got here first and already sent the notifications.
  if (!updated) return { ok: true, orderNumber: order.order_number }

  if (wasCancelled) {
    await flagPaymentForReview(
      `⚠️ وصل دفع لطلب ملغي ${order.order_number} — يحتاج استرداد أو إعادة تأكيد`,
      order.id,
    )
    return { ok: true, orderNumber: order.order_number }
  }

  await db.insert(admin_notifications).values({
    order_id: order.id,
    message: `تم الدفع عبر ${channelNote}: ${order.order_number} — عمولة ${breakdown.total.toFixed(2)} ر.ع`,
  })

  triggerOrderConfirmation(order.id, 'paid')

  return { ok: true, orderNumber: order.order_number }
}

/** Approve a bank transfer after admin verifies the receipt. */
export async function approveBankTransfer(
  orderId: string,
  notes?: string,
): Promise<{ ok: true; orderNumber: string } | { ok: false; reason: string }> {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!order) return { ok: false, reason: 'Order not found' }

  if (order.payment_status === 'paid') {
    return { ok: true, orderNumber: order.order_number }
  }

  const price = Number.parseFloat(order.price_omr) || 0
  const breakdown = calcCommissionBreakdown(price, 'bank_transfer')

  await db
    .update(orders)
    .set({
      payment_status: 'paid',
      payment_method: 'bank_transfer',
      payment_channel: 'bank_transfer',
      payment_card_last4: null,
      commission_omr: breakdown.total.toFixed(2),
      net_revenue_omr: breakdown.net.toFixed(2),
      paid_at: new Date(),
      status: 'confirmed',
      verification_notes: notes?.trim() || order.verification_notes,
      updated_at: new Date(),
    })
    .where(eq(orders.id, orderId))

  await db.insert(admin_notifications).values({
    order_id: orderId,
    message: `تمت الموافقة على التحويل البنكي: ${order.order_number}`,
  })

  triggerOrderConfirmation(orderId, 'paid')

  return { ok: true, orderNumber: order.order_number }
}

/** Reject bank transfer / request new receipt. */
export async function rejectBankTransfer(
  orderId: string,
  notes?: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!order) return { ok: false, reason: 'Order not found' }

  await db
    .update(orders)
    .set({
      payment_status: 'failed',
      transfer_receipt_url: null,
      verification_notes: notes?.trim() || 'Rejected — new receipt required',
      updated_at: new Date(),
    })
    .where(eq(orders.id, orderId))

  await db.insert(admin_notifications).values({
    order_id: orderId,
    message: `رُفض التحويل البنكي: ${order.order_number}`,
  })

  triggerOrderConfirmation(orderId, 'payment_failed')

  return { ok: true }
}

/**
 * The one place Event Catering's customer number lives.
 * Deliberately not read from an env var: a wrong NEXT_PUBLIC_WHATSAPP once sent
 * every WhatsApp and call button to another business while the page showed this number.
 */
export const WHATSAPP_NUMBER = '96897021006'
export const PHONE_DISPLAY = '+968 9702 1006'

export function whatsappHref(text?: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

const NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP || '96897021006').replace(/\D/g, '')

export function whatsappHref(text?: string) {
  return `https://wa.me/${NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

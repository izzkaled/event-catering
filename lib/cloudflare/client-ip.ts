/**
 * Real client IP for rate limits. Only trust headers the platform sets itself:
 * anyone can send `cf-connecting-ip` or `x-forwarded-for` and get a fresh limit per request.
 */
export function getClientIp(req: Request): string {
  if (process.env.TRUST_CLOUDFLARE_PROXY === 'true') {
    const cf = req.headers.get('cf-connecting-ip')?.trim()
    if (cf) return cf
  }

  // Set by Netlify on every request; a client-supplied value is overwritten.
  const netlify = req.headers.get('x-nf-client-connection-ip')?.trim()
  if (netlify) return netlify

  const fwd = req.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()

  return req.headers.get('x-real-ip')?.trim() || 'unknown'
}

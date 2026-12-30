/**
 * Phone-OTP login has no UI, so its API stays off unless explicitly enabled.
 * When off, existing phone session cookies are ignored too.
 */
export function isPhoneLoginEnabled(): boolean {
  return process.env.PHONE_LOGIN_ENABLED?.trim() === 'true'
}

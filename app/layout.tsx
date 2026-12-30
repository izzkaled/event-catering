import type { CSSProperties } from 'react'
import type { Metadata, Viewport } from 'next'
import { Toaster } from '@/components/ui/sonner'
import { LanguageProvider } from '@/components/language-provider'
import { VisitorTracker } from '@/components/visitor-tracker'
import { MobileBottomNav } from '@/components/mobile-bottom-nav'
import { ContactLauncher } from '@/components/contact-launcher'
import { SplashScreen } from '@/components/splash-screen'
import { SiteAnalyticsProvider } from '@/components/analytics/site-analytics-provider'
import { getGoogleSiteVerification } from '@/lib/analytics'
import {
  OG_IMAGE,
  SEO_DESCRIPTION,
  SEO_DESCRIPTION_AR,
  SEO_DESCRIPTION_EN,
  SEO_KEYWORDS,
  SEO_TITLE_DEFAULT,
  SEO_TITLE_EN,
  SITE_NAME,
  SITE_URL,
} from '@/lib/seo'
import { googleFontsThemeHref, siteThemeCssVars } from '@/lib/site-theme-catalog'
import { getSiteTheme } from '@/lib/site-theme'
import './globals.css'

const googleVerification = getGoogleSiteVerification()

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SEO_TITLE_DEFAULT,
    template: `%s | ${SITE_NAME}`,
  },
  description: SEO_DESCRIPTION,
  keywords: SEO_KEYWORDS,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'event catering',
  classification: 'Event Catering — Catering, Hospitality & Occasions across Oman',
  alternates: {
    canonical: '/',
    languages: {
      'ar-OM': '/',
      'en-OM': '/',
      'x-default': '/',
    },
  },
  openGraph: {
    type: 'website',
    locale: 'ar_OM',
    alternateLocale: ['en_OM'],
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SEO_TITLE_DEFAULT,
    description: SEO_DESCRIPTION_AR,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'إيفنت كاترينج — كاترينج وضيافة مناسبات في عُمان',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SEO_TITLE_EN,
    description: SEO_DESCRIPTION_EN,
    images: [OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  ...(googleVerification
    ? { verification: { google: googleVerification } }
    : {}),
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/images/brand/logo-mark.webp', type: 'image/webp' },
    ],
    apple: [{ url: '/images/brand/logo-mark.webp', type: 'image/webp' }],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#4a234a',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const theme = await getSiteTheme()
  const themeStyle = siteThemeCssVars(theme) as CSSProperties
  const fontsHref = googleFontsThemeHref(theme)

  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className="lang-ar bg-background"
      style={themeStyle}
    >
      <body className="font-ui antialiased min-w-0 text-foreground">
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={fontsHref} precedence="high" />
        <LanguageProvider>
          <SplashScreen />
          {children}
          <VisitorTracker />
          <SiteAnalyticsProvider />
          <MobileBottomNav />
          <ContactLauncher />
        </LanguageProvider>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  )
}

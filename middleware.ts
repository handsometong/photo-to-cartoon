import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { i18n } from '@/i18n.config'
import { match as matchLocale } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'

function getLocale(request: NextRequest): string | undefined {
  // Negotiator expects plain object so we need to transform headers
  const negotiatorHeaders: Record<string, string> = {}
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value))

  // @ts-ignore locales are readonly
  const locales: string[] = i18n.locales

  // Use negotiator and intl-localematcher to get best locale
  let languages = new Negotiator({ headers: negotiatorHeaders }).languages(
    locales
  )

  const locale = matchLocale(languages, locales, i18n.defaultLocale)

  return locale
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Skip middleware for static files (images, CSS, JS, etc.)
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/imgs') ||
    pathname.startsWith('/favicon') ||
    pathname.includes('.') // Skip all files with extensions
  ) {
    return NextResponse.next()
  }

  // Check if there is any supported locale in the pathname
  const pathnameIsMissingLocale = i18n.locales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  )

  // Redirect if there is no locale
  if (pathnameIsMissingLocale) {
    const locale = getLocale(request)

    // For root path, serve English content directly (no redirect)
    if (pathname === '/') {
      return NextResponse.rewrite(new URL('/en', request.url))
    }

    // For Chinese, redirect to /zh
    if (locale === 'zh') {
      return NextResponse.redirect(
        new URL(`/zh${pathname.startsWith('/') ? '' : '/'}${pathname}`, request.url)
      )
    }

    // For other paths, rewrite to English locale
    return NextResponse.rewrite(
      new URL(`/en${pathname.startsWith('/') ? '' : '/'}${pathname}`, request.url)
    )
  }

  // If accessing /en directly, redirect to root
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const newPath = pathname.replace('/en', '') || '/'
    return NextResponse.redirect(new URL(newPath, request.url))
  }
}

export const config = {
  // Matcher ignoring `/_next/`, `/api/`, static files and assets
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|imgs|.*\\..*).*)'],
}

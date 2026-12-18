import { LOCALE_COOKIE, LOCALE_COOKIE_OPTIONS } from '@/i18n/localeCookie'
import { safeLocaleRedirectPath } from '@/i18n/localeRedirect'
import { isLocale } from '@/lib/i18n/config'
import { NextRequest, NextResponse } from 'next/server'

export function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get('locale')
  const redirectPath = safeLocaleRedirectPath(request.nextUrl.searchParams.get('redirect'))
  const redirectUrl = new URL(redirectPath, request.url)
  const response = NextResponse.redirect(redirectUrl)

  if (locale && isLocale(locale)) {
    response.cookies.set(LOCALE_COOKIE, locale, LOCALE_COOKIE_OPTIONS)
  }

  return response
}

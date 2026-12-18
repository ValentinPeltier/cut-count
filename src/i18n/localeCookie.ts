import { defaultLocale, isLocale, LocaleType } from '@/lib/i18n/config'

export const LOCALE_COOKIE = 'NEXT_LOCALE'

/** Shared options so locale persists across routes (not scoped to /login only). */
export const LOCALE_COOKIE_OPTIONS = {
  path: '/',
  sameSite: 'lax' as const,
}

export const resolveLocaleCookie = (current?: string): LocaleType | null => {
  if (current && isLocale(current)) {
    return null
  }
  return defaultLocale
}

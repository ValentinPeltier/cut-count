import { expect } from '@jest/globals'
import { safeLocaleRedirectPath } from './localeRedirect'

describe('safeLocaleRedirectPath', () => {
  it('allows same-origin relative paths', () => {
    expect(safeLocaleRedirectPath('/login')).toBe('/login')
    expect(safeLocaleRedirectPath('/register')).toBe('/register')
  })

  it('falls back to login for external or malformed targets', () => {
    expect(safeLocaleRedirectPath(null)).toBe('/login')
    expect(safeLocaleRedirectPath('https://evil.test')).toBe('/login')
    expect(safeLocaleRedirectPath('//evil.test')).toBe('/login')
  })
})

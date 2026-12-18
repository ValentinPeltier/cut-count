import { Locale } from '@/lib/i18n/config'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import LocaleSelector from './LocaleSelector'

const switchLocale = jest.fn()
const getLocale = jest.fn()
const refresh = jest.fn()

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh }),
}))

jest.mock('@/i18n/locale', () => ({
  getLocale: (...args: unknown[]) => getLocale(...args),
  switchLocale: (...args: unknown[]) => switchLocale(...args),
}))

describe('LocaleSelector', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    getLocale.mockResolvedValue(Locale.FR)
  })

  it('shows the current flag and switches to the other locale from the menu', async () => {
    render(<LocaleSelector />)

    await waitFor(() => {
      expect(screen.getByTestId('locale-selector')).toHaveAttribute('aria-label', 'fr')
    })

    fireEvent.click(screen.getByTestId('locale-selector'))
    fireEvent.click(screen.getByRole('menuitem', { name: 'en' }))

    await waitFor(() => {
      expect(switchLocale).toHaveBeenCalledWith(Locale.EN)
      expect(refresh).toHaveBeenCalled()
    })
  })
})
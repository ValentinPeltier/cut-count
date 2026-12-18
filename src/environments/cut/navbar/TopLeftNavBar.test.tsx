import { Role } from '@/generated/prisma/enums'
import { getMockedAuthUser } from '@/tests/utils/models/user'
import { render, screen } from '@testing-library/react'
import TopLeftNavBar from './TopLeftNavBar'

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

describe('TopLeftNavBar', () => {
  it('shows the Mes Cinémas link for a collaborator with an organization', () => {
    const user = getMockedAuthUser({ role: Role.DEFAULT })

    render(<TopLeftNavBar user={user} />)

    expect(screen.getByRole('link', { name: 'information' })).toHaveAttribute(
      'href',
      `/organisations/${user.organizationVersionId}/modifier`,
    )
  })

  it('shows the Mes Cinémas link for an organization admin', () => {
    const user = getMockedAuthUser({ role: Role.ADMIN })

    render(<TopLeftNavBar user={user} />)

    expect(screen.getByRole('link', { name: 'information' })).toHaveAttribute(
      'href',
      `/organisations/${user.organizationVersionId}/modifier`,
    )
  })

  it('hides the Mes Cinémas link when the user has no organization', () => {
    const user = getMockedAuthUser({ role: Role.DEFAULT, organizationVersionId: null })

    render(<TopLeftNavBar user={user} />)

    expect(screen.queryByRole('link', { name: 'information' })).not.toBeInTheDocument()
  })
})

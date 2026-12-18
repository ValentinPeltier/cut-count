import { getOrganizationVersionWithSitesById } from '@/db/organization'
import { Role } from '@/generated/prisma/enums'
import { mockedOrganizationVersionId } from '@/tests/utils/models/organization'
import { getMockedAuthUser } from '@/tests/utils/models/user'
import { render, screen } from '@testing-library/react'
import OrganizationModifierPage from './page'

jest.mock('@/components/hoc/withAuth', () => ({
  __esModule: true,
  default: (Component: unknown) => Component,
}))

jest.mock('@/db/organization', () => ({
  getOrganizationVersionWithSitesById: jest.fn(),
}))

jest.mock('@/components/pages/EditOrganization', () => ({
  __esModule: true,
  default: ({ disabled }: { disabled?: boolean }) => (
    <div data-testid="edit-organization-page">{disabled ? 'read-only' : 'editable'}</div>
  ),
}))

jest.mock('@/lib/components/pages/NotFound', () => ({
  __esModule: true,
  default: () => <div data-testid="not-found-page" />,
}))

const mockGetOrganizationVersionWithSitesById = jest.mocked(getOrganizationVersionWithSitesById)

const organizationVersion = {
  id: mockedOrganizationVersionId,
  parentId: null,
  organization: { name: 'Cinema', sites: [] },
}

describe('organization modifier page', () => {
  beforeEach(() => {
    mockGetOrganizationVersionWithSitesById.mockResolvedValue(organizationVersion as never)
  })

  it('opens Mes Cinémas in read-only mode for a collaborator of the organization', async () => {
    const user = getMockedAuthUser({
      role: Role.DEFAULT,
      organizationVersionId: mockedOrganizationVersionId,
    })

    render(await OrganizationModifierPage({ params: Promise.resolve({ id: mockedOrganizationVersionId }), user }))

    expect(screen.getByTestId('edit-organization-page')).toHaveTextContent('read-only')
    expect(screen.queryByTestId('not-found-page')).not.toBeInTheDocument()
  })

  it('opens Mes Cinémas as editable for an organization admin', async () => {
    const user = getMockedAuthUser({
      role: Role.ADMIN,
      organizationVersionId: mockedOrganizationVersionId,
    })

    render(await OrganizationModifierPage({ params: Promise.resolve({ id: mockedOrganizationVersionId }), user }))

    expect(screen.getByTestId('edit-organization-page')).toHaveTextContent('editable')
  })

  it('hides Mes Cinémas from a user outside the organization', async () => {
    const user = getMockedAuthUser({
      role: Role.DEFAULT,
      organizationVersionId: 'other-organization-version-id',
    })

    render(await OrganizationModifierPage({ params: Promise.resolve({ id: mockedOrganizationVersionId }), user }))

    expect(screen.getByTestId('not-found-page')).toBeInTheDocument()
    expect(screen.queryByTestId('edit-organization-page')).not.toBeInTheDocument()
  })
})

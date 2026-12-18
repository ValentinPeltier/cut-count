'use server'

import { OrganizationWithSites } from '@/db/account'
import { canDeleteOrganizationVersion, canUpdateOrganizationVersion } from '@/services/permissions/organization'
import { DASHBOARD_ROUTES } from '@/constants/dashboardRoutes'
import { UserSession } from 'next-auth'
import { getTranslations } from 'next-intl/server'
import Breadcrumbs from '../breadcrumbs/Breadcrumbs'
import OrganizationInfo from '../organization/Info'
import StudiesContainer from '../study/StudiesContainer'

interface Props {
  organizationVersion: OrganizationWithSites
  user: UserSession
}

const OrganizationPage = async ({ organizationVersion, user }: Props) => {
  const tNavigation = await getTranslations('navigation')
  const [canUpdate, canDelete] = await Promise.all([
    canUpdateOrganizationVersion(user, organizationVersion.id),
    canDeleteOrganizationVersion(organizationVersion.id),
  ])

  const isClientOrganization = organizationVersion.id !== user.organizationVersionId

  return (
    <>
      <Breadcrumbs
        current={
          isClientOrganization ? organizationVersion.organization.name : tNavigation('organizations')
        }
        links={
          isClientOrganization
            ? [
                { label: tNavigation('home'), link: DASHBOARD_ROUTES.home },
                { label: tNavigation('organizations'), link: DASHBOARD_ROUTES.etudes },
              ]
            : [{ label: tNavigation('home'), link: DASHBOARD_ROUTES.home }]
        }
      />
      <div data-testid="organization-page">
        {false && (
          <OrganizationInfo organizationVersion={organizationVersion} canUpdate={canUpdate} canDelete={canDelete} />
        )}
        <StudiesContainer user={user} organizationVersionId={organizationVersion.id} />
      </div>
    </>
  )
}

export default OrganizationPage
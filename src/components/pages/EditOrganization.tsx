import { OrganizationVersionWithOrganization } from '@/db/organization'
import { getUserApplicationSettings } from '@/db/user'
import Block from '@/lib/components/base/Block'
import { DASHBOARD_ROUTES } from '@/constants/dashboardRoutes'
import { defaultCAUnit } from '@/utils/number'
import { UserSession } from 'next-auth'
import { getTranslations } from 'next-intl/server'
import Breadcrumbs from '../breadcrumbs/Breadcrumbs'
import EditOrganizationForm from '../organization/edit/EditOrganizationForm'

interface Props {
  organizationVersion: OrganizationVersionWithOrganization
  user: UserSession
  disabled?: boolean
}

const EditOrganizationPage = async ({ organizationVersion, user, disabled = false }: Props) => {
  const tNavigation = await getTranslations('navigation')

  const caUnit = (await getUserApplicationSettings(user.accountId))?.caUnit || defaultCAUnit

  return (
    <>
      <Breadcrumbs
        current={tNavigation('information')}
        links={[
          { label: tNavigation('home'), link: DASHBOARD_ROUTES.home },
          { label: tNavigation('organizations'), link: DASHBOARD_ROUTES.etudes },
        ]}
      />
      <Block as="h1" title={tNavigation('information')}>
        <EditOrganizationForm organizationVersion={organizationVersion} caUnit={caUnit} disabled={disabled} />
      </Block>
    </>
  )
}

export default EditOrganizationPage
import withAuth, { UserSessionProps } from '@/components/hoc/withAuth'
import EditOrganizationPage from '@/components/pages/EditOrganization'
import { getOrganizationVersionWithSitesById, OrganizationVersionWithOrganization } from '@/db/organization'
import NotFound from '@/lib/components/pages/NotFound'
import { canEditOrganizationVersion, isInOrgaOrParent } from '@/utils/organization'
import { UUID } from 'crypto'

interface Props {
  params: Promise<{ id: UUID }>
}

const OrganizationView = async (props: Props & UserSessionProps) => {
  const params = await props.params

  const id = params.id
  if (!id || !props.user.organizationVersionId) {
    return <NotFound />
  }

  const organizationVersion = (await getOrganizationVersionWithSitesById(id)) as OrganizationVersionWithOrganization
  if (!organizationVersion || !isInOrgaOrParent(props.user.organizationVersionId, organizationVersion)) {
    return <NotFound />
  }

  const canEditOrganization = canEditOrganizationVersion(props.user, organizationVersion)

  return (
    <EditOrganizationPage organizationVersion={organizationVersion} user={props.user} disabled={!canEditOrganization} />
  )
}

export default withAuth(OrganizationView)

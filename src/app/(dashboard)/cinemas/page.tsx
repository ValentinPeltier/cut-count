import withAuth, { UserSessionProps } from '@/components/hoc/withAuth'
import EditOrganizationPage from '@/components/pages/EditOrganization'
import { getOrganizationVersionWithSitesById, OrganizationVersionWithOrganization } from '@/db/organization'
import NotFound from '@/lib/components/pages/NotFound'
import { canEditOrganizationVersion, isInOrgaOrParent } from '@/utils/organization'

const Cinemas = async ({ user }: UserSessionProps) => {
  const id = user.organizationVersionId
  if (!id) {
    return <NotFound />
  }

  const organizationVersion = (await getOrganizationVersionWithSitesById(id)) as OrganizationVersionWithOrganization
  if (!organizationVersion || !isInOrgaOrParent(id, organizationVersion)) {
    return <NotFound />
  }

  const canEditOrganization = canEditOrganizationVersion(user, organizationVersion)

  return (
    <EditOrganizationPage organizationVersion={organizationVersion} user={user} disabled={!canEditOrganization} />
  )
}

export default withAuth(Cinemas)
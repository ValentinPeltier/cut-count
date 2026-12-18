'use server'

import withAuth, { UserSessionProps } from '@/components/hoc/withAuth'
import ProfilePage from '@/components/pages/Profile'
import Block from '@/lib/components/base/Block'
import { getOrgNameByOrgVersionId } from '@/db/organization'
import { getTranslations } from 'next-intl/server'
import pakage from '../../../../package.json'

const Profile = async ({ user }: UserSessionProps) => {
  const tNavigation = await getTranslations('navigation')
  const organizationName = (await getOrgNameByOrgVersionId(user.organizationVersionId)) ?? null

  return (
    <Block title={tNavigation('profile')} as="h1">
      <ProfilePage version={pakage.version} organizationName={organizationName} />
    </Block>
  )
}

export default withAuth(Profile)

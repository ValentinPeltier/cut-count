import type { FullStudy } from '@/db/study'
import StudyRightsCut from '@/environments/cut/study/StudyRightsCut'
import NotFound from '@/lib/components/pages/NotFound'
import { getAccountRoleOnStudy } from '@/utils/study'
import { UserSession } from 'next-auth'
import { getTranslations } from 'next-intl/server'
import { studyBreadcrumbLinks } from '../breadcrumbs/studyBreadcrumbLinks'
import Breadcrumbs from '../breadcrumbs/Breadcrumbs'

interface Props {
  study: FullStudy
  user: UserSession
}

const StudyRightsPage = async ({ study, user }: Props) => {
  const tNav = await getTranslations('nav')
  const tNavigation = await getTranslations('navigation')
  const userRoleOnStudy = getAccountRoleOnStudy(user, study)

  if (!userRoleOnStudy) {
    return <NotFound />
  }

  return (
    <>
      <Breadcrumbs
        current={tNav('studyRights')}
        links={studyBreadcrumbLinks(study, {
          home: tNavigation('home'),
          organizations: tNavigation('organizations'),
        })}
      />
      <StudyRightsCut study={study} />
    </>
  )
}

export default StudyRightsPage

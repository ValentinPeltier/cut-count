import { getOrganizationVersionAccounts } from '@/db/organization'
import type { FullStudy } from '@/db/study'
import Block from '@/lib/components/base/Block'
import NotFound from '@/lib/components/pages/NotFound'
import { getAccountRoleOnStudy } from '@/utils/study'
import { UserSession } from 'next-auth'
import { getTranslations } from 'next-intl/server'
import { DASHBOARD_ROUTES } from '@/constants/dashboardRoutes'
import { studyBreadcrumbLinks } from '../breadcrumbs/studyBreadcrumbLinks'
import Breadcrumbs from '../breadcrumbs/Breadcrumbs'
import NewStudyRightForm from '../study/rights/NewStudyRightForm'

interface Props {
  study: FullStudy
  user: UserSession
}
const NewStudyRightPage = async ({ study, user }: Props) => {
  const tNav = await getTranslations('nav')
  const tNavigation = await getTranslations('navigation')
  const t = await getTranslations('study.rights.new')

  const accounts = study.organizationVersion
    ? await getOrganizationVersionAccounts(study.organizationVersion.parentId || study.organizationVersion.id)
    : []
  const accountRole = getAccountRoleOnStudy(user, study)

  if (!accountRole) {
    return <NotFound />
  }

  const existingAccounts = study.allowedUsers.map((allowedUser) => allowedUser.account.user.email)

  return (
    <>
      <Breadcrumbs
        current={tNav('newStudyRight')}
        links={studyBreadcrumbLinks(
          study,
          { home: tNavigation('home'), organizations: tNavigation('organizations') },
          [{ label: tNav('studyRights'), link: `${DASHBOARD_ROUTES.etude(study.id)}/cadrage` }],
        )}
      />
      <Block title={t('title', { name: study.name })} as="h1">
        <NewStudyRightForm
          study={study}
          accounts={accounts}
          existingAccounts={existingAccounts}
          accountRole={accountRole}
        />
      </Block>
    </>
  )
}

export default NewStudyRightPage

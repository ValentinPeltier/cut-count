import Block from '@/lib/components/base/Block'
import { DASHBOARD_ROUTES } from '@/constants/dashboardRoutes'
import { useTranslations } from 'next-intl'
import Breadcrumbs from '../breadcrumbs/Breadcrumbs'
import { UserSessionProps } from '../hoc/withAuth'
import NewMemberForm from '../team/NewMemberForm'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const NewMemberPage = ({ user }: UserSessionProps) => {
  const tNavigation = useTranslations('navigation')
  const t = useTranslations('newMember')
  return (
    <>
      <Breadcrumbs
        current={t('title')}
        links={[
          { label: tNavigation('home'), link: DASHBOARD_ROUTES.home },
          { label: tNavigation('team'), link: DASHBOARD_ROUTES.equipe },
        ]}
      />
      <Block title={t('title')} as="h1">
        <NewMemberForm />
      </Block>
    </>
  )
}

export default NewMemberPage

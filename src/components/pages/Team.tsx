'use client'

import { TeamMember } from '@/db/account'
import { UserStatus } from '@/generated/prisma/enums'
import { DASHBOARD_ROUTES } from '@/constants/dashboardRoutes'
import { UserSession } from 'next-auth'
import { SessionProvider } from 'next-auth/react'
import { useTranslations } from 'next-intl'
import Breadcrumbs from '../breadcrumbs/Breadcrumbs'
import InvitationsToValidate from '../team/InvitationsToValidate'
import PendingInvitations from '../team/PendingInvitations'
import Team from '../team/TeamTable'

interface Props {
  user: UserSession
  team: TeamMember[]
  crOrga?: boolean
}

const TeamPage = ({ user, team, crOrga = false }: Props) => {
  const tNavigation = useTranslations('navigation')

  return (
    <SessionProvider>
      <div data-testid="team-page">
        <Breadcrumbs
          current={tNavigation('team')}
          links={[{ label: tNavigation('home'), link: DASHBOARD_ROUTES.home }]}
        />
        <InvitationsToValidate
          usersToValidate={team.filter((member) => member.status === UserStatus.PENDING_REQUEST)}
          user={user}
        />
        <PendingInvitations team={team.filter((member) => member.status === UserStatus.VALIDATED)} user={user} />
        <Team team={team.filter((member) => member.status === UserStatus.ACTIVE)} user={user} crOrga={crOrga} />
      </div>
    </SessionProvider>
  )
}

export default TeamPage
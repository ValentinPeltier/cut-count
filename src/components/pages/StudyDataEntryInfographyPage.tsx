'use client'

import type { FullStudy } from '@/db/study'
import { StudyRole } from '@/generated/prisma/enums'
import Block from '@/lib/components/base/Block'
import { UserSession } from 'next-auth'
import { useTranslations } from 'next-intl'
import { studyBreadcrumbLinks } from '../breadcrumbs/studyBreadcrumbLinks'
import Breadcrumbs from '../breadcrumbs/Breadcrumbs'
import StudyManagementActions from '../study/StudyManagementActions'
import AllPostsInfographyContainer from '../study/infography/AllPostsInfographyContainer'
import SelectStudySite from '../study/site/SelectStudySite'
import useStudySite from '../study/site/useStudySite'

interface Props {
  study: FullStudy
  userRole: StudyRole
  user: UserSession
  canDeleteStudy?: boolean
  organizationVersionId: string | null
}

const StudyDataEntryInfographyPage = ({ study, userRole, canDeleteStudy, organizationVersionId }: Props) => {
  const tNavigation = useTranslations('navigation')
  const tStudyNav = useTranslations('study.navigation')
  const { siteId, studySiteId, setSite } = useStudySite(study)

  return (
    <>
      <Breadcrumbs
        current={tStudyNav('dataEntry')}
        links={studyBreadcrumbLinks(study, {
          home: tNavigation('home'),
          organizations: tNavigation('organizations'),
        })}
      />
      <StudyManagementActions
        study={study}
        organizationVersionId={organizationVersionId}
        canDeleteStudy={canDeleteStudy}
        userRole={userRole}
        siteId={siteId}
      >
        {(studyActions) => (
          <Block
            title={tStudyNav('dataEntry')}
            as="h2"
            actions={[...(studyActions ?? [])]}
            rightComponent={
              <SelectStudySite sites={study.sites} defaultValue={siteId} setSite={setSite} showAllOption={false} />
            }
          >
            <AllPostsInfographyContainer study={study} studySiteId={studySiteId} siteId={siteId} />
          </Block>
        )}
      </StudyManagementActions>
    </>
  )
}

export default StudyDataEntryInfographyPage

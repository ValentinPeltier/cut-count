import type { FullStudy } from '@/db/study'
import AllResultsPublicodes from '@/environments/simplified/study/results/AllResultsPublicodes'
import { useTranslations } from 'next-intl'
import { studyBreadcrumbLinks } from '../breadcrumbs/studyBreadcrumbLinks'
import Breadcrumbs from '../breadcrumbs/Breadcrumbs'

interface Props {
  study: FullStudy
}

const ResultsPage = ({ study }: Props) => {
  const tNavigation = useTranslations('navigation')
  const tStudyNav = useTranslations('study.navigation')

  return (
    <>
      <Breadcrumbs
        current={tStudyNav('results')}
        links={studyBreadcrumbLinks(study, {
          home: tNavigation('home'),
          organizations: tNavigation('organizations'),
        })}
      />
      <AllResultsPublicodes study={study} />
    </>
  )
}

export default ResultsPage

import { DASHBOARD_ROUTES } from '@/constants/dashboardRoutes'

type StudyForBreadcrumb = {
  id: string
  name: string
  organizationVersion?: {
    id: string
    isCR: boolean
    organization: { name: string }
  } | null
}

export const studyBreadcrumbLinks = (
  study: StudyForBreadcrumb,
  labels: { home: string; organizations: string },
  additionalLinks: { label: string; link: string }[] = [],
) => {
  const links: { label: string; link: string }[] = [
    { label: labels.home, link: DASHBOARD_ROUTES.home },
    { label: labels.organizations, link: DASHBOARD_ROUTES.etudes },
  ]

  if (study.organizationVersion?.isCR) {
    links.push({
      label: study.organizationVersion.organization.name,
      link: DASHBOARD_ROUTES.etudesOrganisation(study.organizationVersion.id),
    })
  }

  links.push({ label: study.name, link: DASHBOARD_ROUTES.etude(study.id) }, ...additionalLinks)

  return links
}
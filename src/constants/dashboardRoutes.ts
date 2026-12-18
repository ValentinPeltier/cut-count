export const DASHBOARD_ROUTES = {
  home: '/',
  etudes: '/etudes',
  etudesCreer: '/etudes/creer',
  equipe: '/equipe',
  equipeAjouter: '/equipe/ajouter',
  aide: '/aide',
  cinemas: '/cinemas',
  etude: (studyId: string) => `/etudes/${studyId}`,
  etudesOrganisation: (organizationVersionId: string) => `/etudes/organisations/${organizationVersionId}`,
  etudesOrganisationCreer: (organizationVersionId: string) => `/etudes/organisations/${organizationVersionId}/creer`,
} as const
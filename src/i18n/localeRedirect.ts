export const safeLocaleRedirectPath = (value: string | null) => {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return '/login'
  }
  return value
}

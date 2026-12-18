import NavbarLink from '@/lib/ui/navbar/NavbarLink'
import { UserSession } from 'next-auth'
import { useTranslations } from 'next-intl'

interface Props {
  user: UserSession
}

const TopLeftNavBar = ({ user }: Props) => {
  const t = useTranslations('navigation')

  if (!user.organizationVersionId) {
    return <NavbarLink href="/etudes">{t('organizations')}</NavbarLink>
  }

  return (
    <>
      <NavbarLink href="/cinemas">{t('information')}</NavbarLink>
      <NavbarLink href="/equipe">{t('team')}</NavbarLink>
      <NavbarLink href="/etudes">{t('organizations')}</NavbarLink>
    </>
  )
}

export default TopLeftNavBar

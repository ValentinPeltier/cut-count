'use client'

import { Logo } from '@/components/base/Logo'
import LocaleSelector from '@/components/locale/LocaleSelector'
import CutTopLeftNavBar from '@/environments/cut/navbar/TopLeftNavBar'
import { signOutEnv } from '@/lib/services/auth/auth.utils'
import AppBar from '@/lib/ui/navbar/AppBar'
import NavbarButton from '@/lib/ui/navbar/NavbarButton'
import NavbarLink from '@/lib/ui/navbar/NavbarLink'
import { isSuperAdmin } from '@/utils/user'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings'
import HelpOutlinedIcon from '@mui/icons-material/HelpOutlined'
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew'
import { Box, Container, Toolbar } from '@mui/material'
import classNames from 'classnames'
import { UserSession } from 'next-auth'
import { useTranslations } from 'next-intl'

interface Props {
  user: UserSession
}

const Navbar = ({ user }: Props) => {
  const t = useTranslations('navigation')

  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar variant="dense">
        <Container maxWidth="lg" className="justify-between">
          <Box className={classNames('flex-cc', 'gapped1')}>
            <NavbarLink href="/" aria-label={t('home')} title={t('home')}>
              <Logo />
            </NavbarLink>
            <CutTopLeftNavBar user={user} />
          </Box>
          <div className="flex gapped1">
            <Box>
              <div className="h100 align-center">
                <LocaleSelector inheritNavbarColors />
                {isSuperAdmin(user.role) && (
                  <NavbarButton href="/administration" aria-label={t('adminPanel')} data-testid="admin-panel-link">
                    <AdminPanelSettingsIcon />
                  </NavbarButton>
                )}
                <NavbarButton rel="noreferrer noopener" href="/ressources" aria-label={t('help')}>
                  <HelpOutlinedIcon />
                </NavbarButton>
                <NavbarButton aria-label={t('profile')} href="/profil">
                  <AccountCircleIcon />
                </NavbarButton>
                <NavbarButton title={t('logout')} aria-label={t('logout')} onClick={() => signOutEnv()}>
                  <PowerSettingsNewIcon />
                </NavbarButton>
              </div>
            </Box>
          </div>
        </Container>
      </Toolbar>
    </AppBar>
  )
}

export default Navbar

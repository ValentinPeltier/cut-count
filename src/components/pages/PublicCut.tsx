'use client'

import { getLocale } from '@/i18n/locale'
import PublicContainer from '@/lib/components/base/PublicContainer'
import Image from '@/lib/components/document/Image'
import { defaultLocale, Locale, LocaleType } from '@/lib/i18n/config'
import { customRich } from '@/lib/utils/customRich'
import { alpha, Box, Container, Divider, styled, Typography } from '@mui/material'
import classNames from 'classnames'
import { useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import { ReactNode, useEffect, useState } from 'react'
import styles from './Public.module.css'

const StyledPublicCutPage = styled(Box)(({ theme }) => ({
  background: theme.palette.primary.main,
  border: '3px',
  borderRadius: '1rem 0 0 1rem',
  color: theme.palette.primary.contrastText,
  minWidth: '50%',
}))

const StyledLoginForm = styled(Container)(({ theme }) => ({
  border: `4px solid ${theme.palette.primary.main}`,
  borderLeft: '0px',
  borderRadius: '0 1rem 1rem 0',
  padding: '1.5rem',
  background: alpha(theme.palette.primary.main, 0.05),
}))

interface Props {
  children: ReactNode
}
const PublicCutPage = ({ children }: Props) => {
  const pathname = usePathname()
  const t = useTranslations('login')
  const tLocale = useTranslations('locale')
  const [locale, setLocale] = useState<LocaleType>(defaultLocale)

  useEffect(() => {
    getLocale().then(setLocale)
  }, [])

  const languages = [
    { name: tLocale('fr'), code: 'FR', target: Locale.FR },
    { name: tLocale('en'), code: 'EN', target: Locale.EN },
  ]

  return (
    <PublicContainer>
      <StyledPublicCutPage className={classNames('grow text-center')}>
        <Box sx={{ p: '0.1rem', borderBottom: '1px solid', borderColor: 'success.light' }}>
          <Box className="justify-around flex-col gapped1" sx={{ minHeight: '400px', px: '1rem', py: '2rem' }}>
            <Typography className="title-h2">{t('welcome')}</Typography>
            {/* Native img: next/image priority preload often mismatches SVG usage and warns in console */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/logo-filled.svg"
              alt="logo"
              width={400}
              height={400}
              className={classNames(styles.image, 'w100')}
              fetchPriority="high"
              decoding="async"
            />
            <Typography className="title-h6 bold">{t('subtext')}</Typography>
            <div className="justify-center">
              <Divider sx={{ borderColor: 'primary.contrastText' }} className={styles.divider} />
            </div>
            <Typography className={classNames(styles.explanation, styles.richLinksCut)}>
              {customRich(t, 'explanation', {})}
            </Typography>
          </Box>
        </Box>
        <p className={styles.richLinks}>{customRich(t, 'question', {})}</p>
        <Box className="justify-between" sx={{ padding: '1.2rem' }}>
          <Image className={styles.france2030Logo} src="/img/france_2030.png" alt="logo" width={204} height={198} />
          <Typography
            sx={{ textAlign: 'justify', width: '75%', fontSize: '0.8rem', display: 'flex', alignItems: 'center' }}
          >
            {t('explanation2')}
          </Typography>
        </Box>
        <Box className="justify-between" sx={{ padding: '1rem' }}>
          <Image className={styles.france2030Logo} src="/img/CINEO.png" alt="logo" width={80} height={78} />
          <Typography
            sx={{ textAlign: 'justify', width: '75%', fontSize: '0.8rem', display: 'flex', alignItems: 'center' }}
          >
            {t('cineo')}
          </Typography>
        </Box>
      </StyledPublicCutPage>
      <StyledLoginForm className={classNames('grow flex-col')}>
        <div className={classNames(styles.header, 'justify-between')}>
          <div className={classNames(styles.locales, 'flex')}>
            {languages.map((language) => (
              <button
                key={language.target}
                title={language.name}
                aria-label={language.name}
                className={classNames(styles.flag, 'flex', {
                  [styles.selected]: language.target === locale,
                })}
                onClick={() => {
                  const params = new URLSearchParams({
                    locale: language.target,
                    redirect: pathname,
                  })
                  window.location.assign(`/api/locale?${params}`)
                }}
              >
                <Image alt={language.name} src={`/img/${language.code}.svg`} width={30} height={20} />
              </button>
            ))}
          </div>
        </div>
        {children}
      </StyledLoginForm>
    </PublicContainer>
  )
}

export default PublicCutPage

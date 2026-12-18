'use client'

import { getLocale, switchLocale } from '@/i18n/locale'
import Image from '@/lib/components/document/Image'
import { availableLocales, defaultLocale, LocaleType } from '@/lib/i18n/config'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import { Button, Menu, MenuItem } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { MouseEvent, useEffect, useId, useState } from 'react'

const LOCALE_FLAG_CODE: Record<LocaleType, string> = {
  fr: 'FR',
  en: 'EN',
}

interface Props {
  /** Match primary AppBar text/icon color in the top navbar */
  inheritNavbarColors?: boolean
}

const LocaleSelector = ({ inheritNavbarColors = false }: Props) => {
  const t = useTranslations('locale')
  const router = useRouter()
  const menuId = useId()
  const [locale, setLocale] = useState<LocaleType>(defaultLocale)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const open = Boolean(anchorEl)

  useEffect(() => {
    getLocale().then(setLocale)
  }, [])

  const openMenu = (event: MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const closeMenu = () => {
    setAnchorEl(null)
  }

  const onSelectLocale = async (nextLocale: LocaleType) => {
    closeMenu()
    await switchLocale(nextLocale)
    setLocale(nextLocale)
    router.refresh()
  }

  const otherLocales = availableLocales.filter((availableLocale) => availableLocale !== locale)

  return (
    <>
      <Button
        data-testid="locale-selector"
        aria-label={t(locale)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        color={inheritNavbarColors ? 'inherit' : 'primary'}
        onClick={openMenu}
        size="small"
        sx={{ minWidth: 0, px: 0.75, py: 0.25, gap: 0.25 }}
      >
        <Image alt="" src={`/img/${LOCALE_FLAG_CODE[locale]}.svg`} width={30} height={20} />
        <KeyboardArrowDownIcon fontSize="small" sx={inheritNavbarColors ? { color: 'inherit' } : undefined} />
      </Button>
      <Menu id={menuId} anchorEl={anchorEl} open={open} onClose={closeMenu}>
        {otherLocales.map((availableLocale) => (
          <MenuItem
            key={availableLocale}
            data-value={availableLocale}
            aria-label={t(availableLocale)}
            onClick={() => onSelectLocale(availableLocale)}
          >
            <Image alt="" src={`/img/${LOCALE_FLAG_CODE[availableLocale]}.svg`} width={30} height={20} />
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}

export default LocaleSelector
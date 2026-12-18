import { useTranslations } from 'next-intl'
import styles from './TableEmptyCell.module.css'

interface Props {
  value: unknown
}

const formatCellValue = (value: unknown) => {
  if (value == null) {
    return ''
  }
  if (typeof value === 'string') {
    return value.trim()
  }
  return String(value).trim()
}

export const TableEmptyCell = ({ value }: Props) => {
  const t = useTranslations('table')
  const text = formatCellValue(value)

  if (!text) {
    return <span className={styles.empty}>{t('emptyCell')}</span>
  }

  return <>{text}</>
}
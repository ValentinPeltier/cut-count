'use client'

/* eslint-disable react-compiler/react-compiler */

import { Level } from '@/generated/prisma/enums'
import { Table as BaseTable, HelpIcon, TableEmptyCell } from '@/lib/components'
import Block from '@/lib/components/base/Block'
import { TableActionButton } from '@/lib/components/base/TableActionButton'
import Modal from '@/lib/components/modals/Modal'
import { ApiResponse } from '@/lib/utils/serverResponse'
import { RoleBcOrMip } from '@/lib/utils/types'
import { isAssignableOrganizationRole } from '@/services/roles'
import { ColumnDef, StockFeatures, stockFeatures, useTable } from '@tanstack/react-table'
import { useTranslations } from 'next-intl'
import { useCallback, useMemo, useState } from 'react'
import SelectRoleCommon from './SelectRoleCommon'
import styles from './TeamTableCommon.module.css'

export type TeamMemberCommon = {
  user: {
    email: string
    firstName: string
    lastName: string
    level: Level | null
  }
  role: RoleBcOrMip
  updatedAt: Date
}

interface Props {
  email: string
  team: TeamMemberCommon[]
  canUpdateTeam: boolean
  teamRoles: RoleBcOrMip[]
  deleteMember: () => Promise<void>
  deletionError: string
  setDeletionErrorData: (data: DeletionErrorData[] | undefined) => void
  changeRole: (email: string, newRole: RoleBcOrMip) => Promise<ApiResponse>

  deletionErrorData?: DeletionErrorData[]
  crOrga?: boolean
  canEditSelfRole?: boolean
  setDeletingMember: (value: string) => void
  deletingMember: string
}

type DeletionErrorData = {
  id: string
  name: string
  organization: string
}

const TeamTableCommon = ({
  email,
  team,
  canUpdateTeam,
  teamRoles,
  deleteMember,
  deletionError,
  deletionErrorData,
  setDeletionErrorData,
  crOrga,
  canEditSelfRole,
  changeRole,
  setDeletingMember,
  deletingMember,
}: Props) => {
  const t = useTranslations('team.table')
  const tNavigation = useTranslations('navigation')
  const tAction = useTranslations('common.action')
  const tRole = useTranslations('role')
  const [displayRoles, setDisplayRoles] = useState(false)

  const columns = useMemo(() => {
    const col: ColumnDef<StockFeatures, TeamMemberCommon>[] = [
      {
        header: t('firstName'),
        accessorKey: 'user.firstName',
        cell: ({ getValue }) => <TableEmptyCell value={getValue()} />,
      },
      {
        header: t('lastName'),
        accessorKey: 'user.lastName',
        cell: ({ getValue }) => <TableEmptyCell value={getValue()} />,
      },
      {
        header: t('email'),
        accessorKey: 'user.email',
        cell: ({ getValue }) => <TableEmptyCell value={getValue()} />,
      },
    ]

    col.push({
      header: () => (
        <span className={styles.roleHeader}>
          {t('role')}
          <HelpIcon
            onClick={() => setDisplayRoles((open) => !open)}
            label={tRole('guide')}
          />
        </span>
      ),
      accessorKey: 'role',
      cell: ({ getValue, row }) => {
        const role = getValue() as RoleBcOrMip
        if (!isAssignableOrganizationRole(role)) {
          return <>{tRole(role)}</>
        }
        return canUpdateTeam ? (
          <SelectRoleCommon
            currentUserEmail={email}
            currentRole={role}
            email={row.original.user.email}
            level={row.original.user.level}
            teamRoles={teamRoles}
            canEditSelfRole={canEditSelfRole}
            changeRole={changeRole}
          />
        ) : (
          <>{tRole(role)}</>
        )
      },
    })

    if (canUpdateTeam) {
      col.push({
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          return row.original.user.email !== email ? (
            <TableActionButton
              type="delete"
              onClick={() => setDeletingMember(row.original.user.email)}
              data-testid="delete-member-button"
            />
          ) : null
        },
      })
    }
    return col
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, canUpdateTeam, email, tRole])

  const table = useTable({
    features: stockFeatures,
    columns,
    data: team,
  })

  const onClose = useCallback(() => {
    setDeletingMember('')
    setDeletionErrorData(undefined)
  }, [setDeletingMember, setDeletionErrorData])

  return (
    <>
      <Block
        title={tNavigation('team')}
        id="team-table-title"
        actions={
          canUpdateTeam
            ? [
                {
                  actionType: 'link',
                  href: '/equipe/ajouter',
                  'data-testid': 'add-member-link',
                  children: t('newUser'),
                },
              ]
            : undefined
        }
      >
        <BaseTable table={table} testId="team" align="left" />
      </Block>
      <Modal
        open={displayRoles}
        label="organization-roles"
        title={tRole('guide')}
        onClose={() => setDisplayRoles(false)}
        actions={[
          {
            actionType: 'button',
            ['data-testid']: 'organization-roles-cancel',
            onClick: () => setDisplayRoles(false),
            children: tAction('close'),
          },
        ]}
      >
        {teamRoles.map((role) => (
          <p key={role} className="mb-2">
            <b>{tRole(role)} :</b> {tRole(`${role}_description${crOrga ? '_CR' : ''}`)}
          </p>
        ))}
      </Modal>
      <Modal
        open={!!deletingMember}
        label="member-deletion"
        title={t('userDeletion')}
        onClose={onClose}
        actions={[
          {
            actionType: 'button',
            ['data-testid']: 'delete-member-cancel',
            onClick: onClose,
            className: 'secondary',
            children: tAction('cancel'),
          },
          {
            actionType: 'button',
            ['data-testid']: 'delete-member-validation',
            onClick: deleteMember,
            children: tAction('confirm'),
            disabled: !!deletionErrorData,
          },
        ]}
      >
        {t('userDeletionDescription')}
        {deletionErrorData && (
          <div className="error mt1">
            <span>{t(deletionError)}</span>
            <ul className={styles.studiesList}>
              {deletionErrorData?.map((study) => (
                <li key={study.id}>
                  <a href={`/etudes/${study.id}`}>{study.name}</a> ({study.organization})
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </>
  )
}

export default TeamTableCommon

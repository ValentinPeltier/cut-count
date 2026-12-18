'use client'

import CenteredLoader from '@/components/base/CenteredLoader'
import { FormCheckbox } from '@/components/form/Checkbox'
import GlobalSites from '@/components/organization/Sites'
import type { Cnc } from '@/generated/prisma/client'
import { SiteCAUnit } from '@/generated/prisma/enums'
import { TableActionButton } from '@/lib/components/base/TableActionButton'
import { TableEmptyCell } from '@/lib/components/base/TableEmptyCell'
import { FormTextField } from '@/lib/components/form/TextField'
import { useServerFunction } from '@/lib/components/hooks/useServerFunction'
import { getAllCNCs } from '@/services/serverFunctions/cnc'
import { SitesCommand } from '@/services/serverFunctions/study.command'
import { Autocomplete, TextField } from '@mui/material'
import { ColumnDef, StockFeatures } from '@tanstack/react-table'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Controller, UseFormReturn } from 'react-hook-form'

interface Props {
  form: UseFormReturn<SitesCommand>
  sites: SitesCommand['sites']
  withSelection?: boolean
  disabled?: boolean
  caUnit?: SiteCAUnit
  tableAlign?: 'left' | 'center'
}

const Sites = ({ sites, form, withSelection, disabled = false, tableAlign = 'center' }: Props) => {
  const t = useTranslations('organization.sites')
  // `columns` must stay referentially stable: TanStack uses each `cell` function as a component type,
  // so rebuilding the columns re-mounts every cell and inputs lose focus while being typed into.
  // `useTranslations` returns a new function on each render, hence the ref.
  const tRef = useRef(t)
  // eslint-disable-next-line react-hooks/refs
  tRef.current = t
  const { callServerFunction } = useServerFunction()
  const [cncs, setCNCs] = useState<Cnc[] | null>(null)
  const cncsRequested = useRef(false)

  useEffect(() => {
    const fetchCNCs = async () => {
      const response = await callServerFunction(async () => {
        const data = await getAllCNCs()
        return { success: true, data }
      })

      if (response.success) {
        setCNCs(response.data)
      } else {
        setCNCs([])
      }
    }

    if (!cncsRequested.current) {
      cncsRequested.current = true
      fetchCNCs()
    }
  }, [callServerFunction])

  // Track original site data to detect manual changes
  const originalSiteDataRef = useRef<
    Record<number, { cncCode: string; name: string; postalCode: string; city: string; cncId: string }>
  >({})

  const setCncData = useCallback(
    (cnc: Cnc | null, index: number) => {
      const { setValue, getValues } = form
      const sites = getValues('sites')

      // Initialize original values if not set
      if (!(index in originalSiteDataRef.current)) {
        const currentSite = sites[index]
        originalSiteDataRef.current[index] = {
          cncCode: currentSite?.cncCode || '',
          name: currentSite?.name || '',
          postalCode: currentSite?.postalCode || '',
          city: currentSite?.city || '',
          cncId: currentSite?.cncId || '',
        }
      }

      const originalData = originalSiteDataRef.current[index]

      if (!cnc) {
        setValue(`sites.${index}.cncId`, '')
        setValue(`sites.${index}.name`, '')
        setValue(`sites.${index}.postalCode`, '')
        setValue(`sites.${index}.city`, '')
        setValue(`sites.${index}.cncCode`, '')
        return
      }

      // If going back to original value, restore original site data
      if (cnc.cncCode === originalData.cncCode) {
        setValue(`sites.${index}.cncId`, originalData.cncId)
        setValue(`sites.${index}.name`, originalData.name)
        setValue(`sites.${index}.postalCode`, originalData.postalCode)
        setValue(`sites.${index}.city`, originalData.city)
        setValue(`sites.${index}.cncCode`, originalData.cncCode)
        return
      }

      setValue(`sites.${index}.cncId`, cnc.id || '')
      setValue(`sites.${index}.cncCode`, cnc.cncCode || '')
      setValue(`sites.${index}.name`, cnc.nom || '')
      setValue(`sites.${index}.postalCode`, cnc.codeInsee || '')
      setValue(`sites.${index}.city`, cnc.commune || '')
    },
    [form],
  )

  const columns = useMemo(() => {
    const columns = [
      {
        id: 'cncId',
        // eslint-disable-next-line react-hooks/refs
        header: tRef.current('cnc'),
        accessorKey: 'cncId',
        cell: ({ row, getValue }) =>
          !disabled && form ? (
            <>
              {withSelection ? (
                <div className="align-center">
                  <FormCheckbox
                    control={form.control}
                    translation={tRef.current}
                    name={`sites.${row.index}.selected`}
                    data-testid="organization-sites-checkbox"
                  />
                  <TableEmptyCell value={row.original.cncCode || getValue<string>()} />
                </div>
              ) : (
                <Controller
                  name={`sites.${row.index}.cncCode`}
                  control={form.control}
                  defaultValue=""
                  render={({ field }) => {
                    const selectedCnc = cncs?.find((cnc) => cnc.cncCode === field.value)
                    return (
                      <Autocomplete
                        data-testid="edit-site-cnc"
                        freeSolo
                        options={cncs ?? []}
                        filterOptions={(options, { inputValue }) =>
                          options.filter((option) =>
                            `${option.cncCode} ${option.nom} ${option.dep}`
                              .toLowerCase()
                              .includes(inputValue.toLowerCase()),
                          )
                        }
                        value={selectedCnc || null}
                        inputValue={field.value || ''}
                        onChange={(_, newValue) => {
                          if (typeof newValue === 'string') {
                            if (!newValue) {
                              setCncData(null, row.index)
                            } else {
                              field.onChange(newValue)
                            }
                          } else {
                            setCncData(newValue, row.index)
                          }
                        }}
                        onInputChange={(_, newInputValue, reason) => {
                          if (reason === 'input') {
                            if (!newInputValue) {
                              setCncData(null, row.index)
                            } else {
                              field.onChange(newInputValue)
                            }
                          }
                        }}
                        getOptionLabel={(option) => {
                          if (typeof option === 'string') {
                            return option
                          }
                          return option.cncCode || ''
                        }}
                        renderOption={(props, option) => (
                          <li {...props} key={option.id}>
                            {`${option.cncCode} - ${option.nom} (${option.dep})`}
                          </li>
                        )}
                        renderInput={(params) => (
                          <TextField {...params} placeholder={tRef.current('cncPlaceholder')} size="small" />
                        )}
                      />
                    )
                  }}
                />
              )}
            </>
          ) : (
            <TableEmptyCell value={row.original.cncCode} />
          ),
      },
      {
        id: 'name',
        // eslint-disable-next-line react-hooks/refs
        header: tRef.current('namePlaceholder'),
        accessorKey: 'name',
        cell: ({ row, getValue }) => {
          if (!disabled && form) {
            if (withSelection) {
              return (
                <div className="align-center">
                  <TableEmptyCell value={getValue()} />
                </div>
              )
            }
            return (
              <FormTextField
                data-testid="edit-site-name"
                control={form.control}
                name={`sites.${row.index}.name`}
                placeholder={tRef.current('namePlaceholder')}
                size="small"
              />
            )
          }
          return <TableEmptyCell value={getValue()} />
        },
      },
      {
        id: 'postalCode',
        // eslint-disable-next-line react-hooks/refs
        header: tRef.current('postalCode'),
        accessorKey: 'postalCode',
        cell: ({ row, getValue }) => {
          if (!disabled && form) {
            if (withSelection) {
              return (
                <div className="align-center">
                  <TableEmptyCell value={getValue()} />
                </div>
              )
            }
            return (
              <FormTextField
                data-testid="organization-sites-postal-code"
                control={form.control}
                name={`sites.${row.index}.postalCode`}
                placeholder={tRef.current('postalCodePlaceholder')}
                size="small"
              />
            )
          }
          return <TableEmptyCell value={getValue()} />
        },
      },
      {
        id: 'city',
        // eslint-disable-next-line react-hooks/refs
        header: tRef.current('city'),
        accessorKey: 'city',
        cell: ({ row, getValue }) => {
          if (!disabled && form) {
            if (withSelection) {
              return (
                <div className="align-center">
                  <TableEmptyCell value={getValue()} />
                </div>
              )
            }
            return (
              <FormTextField
                data-testid="organization-sites-city"
                control={form.control}
                name={`sites.${row.index}.city`}
                placeholder={tRef.current('cityPlaceholder')}
                size="small"
              />
            )
          }
          return <TableEmptyCell value={getValue()} />
        },
      },
    ] as ColumnDef<StockFeatures, SitesCommand['sites'][0]>[]

    if (form && !withSelection && !disabled) {
      // eslint-disable-next-line react-hooks/refs
      columns.push({
        id: 'actions',
        header: '',
        accessorKey: 'id',
        cell: ({ getValue }) => (
          <TableActionButton
            type="delete"
            size="medium"
            data-testid="delete-site-button"
            onClick={() => {
              const id = getValue<string>()
              form.setValue(
                'sites',
                form.getValues('sites').filter((site) => site.id !== id),
              )
            }}
          />
        ),
      })
    }
    return columns
  }, [form, withSelection, disabled, cncs, setCncData])

  if (cncs === null) {
    return <CenteredLoader />
  }

  return (
    <GlobalSites
      sites={sites}
      columns={columns}
      form={form}
      withSelection={withSelection}
      disabled={disabled}
      tableAlign={tableAlign}
    />
  )
}

export default Sites

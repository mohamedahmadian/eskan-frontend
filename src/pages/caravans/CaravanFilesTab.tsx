import { Ticket } from 'lucide-react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { DateText, YearEquivalents } from '../../components/ui/DateText'
import { FormSectionTitle } from '../../components/ui/FormLayout'
import {
  ActionsTh,
  EntityRowActions,
  PaginationBar,
  SortableTh,
  TableCard,
  actionsColClassName,
} from '../../components/ui/ListControls'
import { useListParams } from '../../hooks/useListParams'
import { useListSort } from '../../hooks/useListSort'
import { api } from '../../lib/api'
import { formatNumber } from '../../lib/datetime'
import type { CaravanPilgrimageHistoryItem, Paginated } from '../../types/app'
import { HeadcountPills } from '../reservations/HeadcountPills'
import { ReservationCodeBadge } from '../reservations/ReservationCodeBadge'
import { ReservationStatusBadge } from '../reservations/ReservationStatusBadge'
import {
  createWizardPath,
  isOwnerCreateDraft,
  listHeadcount,
} from '../reservations/reservation-steps'

export function CaravanFilesTab({ caravanId }: { caravanId: string }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const n = (value: number) => formatNumber(value, locale)
  const { page, setPage, searchParams, setParams } = useListParams()
  const { sortBy, sortDir, sortParams, onSort } = useListSort(searchParams, setParams)
  const fromMine = useLocation().pathname.startsWith('/my-caravans')
  const reservationBase = fromMine ? '/my-reservations' : '/reservations'
  const empty = '—'

  const filesQuery = useQuery({
    queryKey: ['caravan', caravanId, 'pilgrimage-history', page, sortBy, sortDir],
    enabled: Boolean(caravanId),
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data } = await api.get<Paginated<CaravanPilgrimageHistoryItem>>(
        `/caravans/${caravanId}/pilgrimage-history`,
        { params: { page, ...sortParams } },
      )
      return data
    },
  })
  const files = filesQuery.data?.items ?? []

  return (
    <section className="space-y-4">
      <FormSectionTitle icon={Ticket}>{t('caravans.tabs.files')}</FormSectionTitle>
      <TableCard
        loading={filesQuery.isLoading}
        empty={t('caravans.filesEmpty')}
        hasRows={files.length > 0}
      >
        <table className="w-full text-sm">
          <thead className="bg-cream-50 text-ink-700">
            <tr>
              <SortableTh
                column="code"
                label={t('reservations.code')}
                sortBy={sortBy}
                sortDir={sortDir}
                onSort={onSort}
              />
              <SortableTh
                column="year"
                label={t('reservations.year')}
                sortBy={sortBy}
                sortDir={sortDir}
                onSort={onSort}
                align="center"
              />
              <SortableTh
                column="stayStartDate"
                label={t('reservations.stayStartDateShort')}
                sortBy={sortBy}
                sortDir={sortDir}
                onSort={onSort}
              />
              <SortableTh
                column="totalCount"
                label={t('reservations.totalCount')}
                sortBy={sortBy}
                sortDir={sortDir}
                onSort={onSort}
              />
              <SortableTh
                column="status"
                label={t('reservations.status')}
                sortBy={sortBy}
                sortDir={sortDir}
                onSort={onSort}
              />
              <ActionsTh />
            </tr>
          </thead>
          <tbody>
            {files.map((item) => {
              const headcount = listHeadcount(item)
              const viewTo = isOwnerCreateDraft(item)
                ? createWizardPath(item.id, reservationBase)
                : `${reservationBase}/${item.id}`
              return (
                <tr key={item.id} className="border-t border-line">
                  <td className="px-4 py-3">
                    <ReservationCodeBadge code={item.code} size="md" />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="space-y-0.5">
                      <div>{n(item.year)}</div>
                      <YearEquivalents year={item.year} stacked />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {item.stayStartDate ? (
                      <DateText value={item.stayStartDate} />
                    ) : (
                      empty
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <HeadcountPills
                      type={item.type}
                      male={headcount.male}
                      female={headcount.female}
                      total={headcount.total}
                      format={n}
                      maleLabel={t('caravans.countMale')}
                      femaleLabel={t('caravans.countFemale')}
                      totalLabel={t('reservations.countTotal')}
                      stacked
                    />
                  </td>
                  <td className="px-4 py-3">
                    <ReservationStatusBadge status={item.status} />
                  </td>
                  <td className={actionsColClassName}>
                    <EntityRowActions viewTo={viewTo} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </TableCard>
      {filesQuery.data ? (
        <PaginationBar
          page={filesQuery.data.page}
          pageSize={filesQuery.data.pageSize}
          total={filesQuery.data.total}
          onPageChange={setPage}
        />
      ) : null}
    </section>
  )
}

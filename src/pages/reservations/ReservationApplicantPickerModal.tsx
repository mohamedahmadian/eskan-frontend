import { IdCard, Phone, Search, UserRound } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { AppModal } from '../../components/ui/AppModal'
import {
  AppForm,
  Button,
  FormField,
  cardClassName,
  fieldClassName,
} from '../../components/ui/Form'
import { api } from '../../lib/api'
import { localizeDigits } from '../../lib/datetime'
import type { ManagedUser, Paginated } from '../../types/app'

function optionButtons(list: HTMLElement | null) {
  return Array.from(list?.querySelectorAll<HTMLButtonElement>('[data-pick-item]') ?? [])
}

function focusOption(button: HTMLButtonElement | undefined) {
  if (!button) return
  button.focus()
  button.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

export function ReservationApplicantPickerModal({
  onClose,
  onSelect,
}: {
  onClose: () => void
  onSelect: (user: ManagedUser) => void
}) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const [term, setTerm] = useState('')
  const [q, setQ] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const query = useQuery({
    queryKey: ['users', 'reservation-applicant-picker', q],
    enabled: q.trim().length >= 2,
    queryFn: async () => {
      const { data } = await api.get<Paginated<ManagedUser> | ManagedUser[]>('/users', {
        params: { q: q.trim(), page: 1, pageSize: 12 },
      })
      return Array.isArray(data) ? data : data.items
    },
  })

  const rows = query.data ?? []
  const resultsReady = q.trim().length >= 2 && !query.isFetching && rows.length > 0

  useEffect(() => {
    if (!resultsReady) return
    const frame = requestAnimationFrame(() => {
      focusOption(optionButtons(listRef.current)[0])
    })
    return () => cancelAnimationFrame(frame)
  }, [resultsReady, query.dataUpdatedAt])

  function onSearch(event: FormEvent) {
    event.preventDefault()
    setQ(term.trim())
  }

  function moveOption(current: number, delta: number, buttons: HTMLButtonElement[]) {
    const last = buttons.length - 1
    if (delta < 0 && current <= 0) {
      searchRef.current?.focus()
      searchRef.current?.select()
      return
    }
    const next = current < 0 ? (delta > 0 ? 0 : last) : Math.min(Math.max(current + delta, 0), last)
    focusOption(buttons[next])
  }

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'ArrowDown' || event.nativeEvent.isComposing) return
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const buttons = optionButtons(listRef.current)
    if (!buttons.length) return
    event.preventDefault()
    focusOption(buttons[0])
  }

  function onResultsKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.nativeEvent.isComposing) return
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const buttons = optionButtons(listRef.current)
    if (!buttons.length) return
    const current = buttons.findIndex((item) => item === event.target)
    event.preventDefault()
    moveOption(current, event.key === 'ArrowDown' ? 1 : -1, buttons)
  }

  return (
    <AppModal
      onClose={onClose}
      labelledBy="reservation-applicant-picker-title"
      zClassName="z-50"
      className={`flex max-h-[min(90vh,40rem)] w-full max-w-lg flex-col overflow-hidden ${cardClassName}`}
    >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 pe-12 sm:px-6">
          <div className="min-w-0">
            <h2
              id="reservation-applicant-picker-title"
              className="text-base font-semibold text-ink-900"
            >
              {t('reservations.pickApplicantTitle')}
            </h2>
            <p className="mt-1 text-xs leading-6 text-ink-600">
              {t('reservations.pickApplicantHint')}
            </p>
          </div>
        </div>

        <div className="space-y-4 overflow-y-auto p-5 sm:p-6">
          <AppForm onSubmit={onSearch} className="space-y-3" autoFocusFirst>
            <FormField
              icon={Search}
              label={t('common.search')}
              htmlFor="reservation-applicant-search"
            >
              <input
                ref={searchRef}
                id="reservation-applicant-search"
                className={fieldClassName}
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                onKeyDown={onSearchKeyDown}
                placeholder={t('reservations.pickApplicantSearchPlaceholder')}
                autoComplete="off"
                aria-controls="reservation-applicant-results"
              />
            </FormField>
            <Button type="submit" className="w-full sm:w-auto">
              <Search className="size-4" aria-hidden />
              {t('common.search')}
            </Button>
          </AppForm>

          {q.trim().length < 2 ? (
            <p className="rounded-2xl border border-dashed border-line bg-cream-50 px-4 py-6 text-center text-sm text-ink-500">
              {t('reservations.pickApplicantSearchHint')}
            </p>
          ) : query.isLoading ? (
            <p className="py-6 text-center text-sm text-ink-500">{t('common.loading')}</p>
          ) : rows.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-cream-50 px-4 py-6 text-center text-sm text-ink-500">
              {t('reservations.pickApplicantEmpty')}
            </p>
          ) : (
            <ul
              ref={listRef}
              id="reservation-applicant-results"
              className="space-y-2"
              onKeyDown={onResultsKeyDown}
            >
              {rows.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    data-pick-item=""
                    onClick={() => onSelect(item)}
                    className="flex w-full items-start gap-3 rounded-2xl border border-line bg-white p-3 text-start transition hover:border-teal-300 hover:bg-teal-50/40 focus:border-teal-300 focus:bg-teal-50/40 focus:outline-none focus:ring-2 focus:ring-teal-400"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-teal-500 text-white">
                      <UserRound className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1 space-y-1">
                      <span className="block font-semibold text-ink-900">{item.fullName}</span>
                      <span className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-600">
                        {item.nationalId ? (
                          <span className="inline-flex items-center gap-1">
                            <IdCard className="size-3.5 shrink-0" aria-hidden />
                            {localizeDigits(item.nationalId, locale)}
                          </span>
                        ) : null}
                        {item.phone ? (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="size-3.5 shrink-0" aria-hidden />
                            {localizeDigits(item.phone, locale)}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
    </AppModal>
  )
}

import {
  Building2,
  CalendarRange,
  ExternalLink,
  Eye,
  Footprints,
  History,
  Hourglass,
  IdCard,
  HandHeart,
  KeyRound,
  MapPin,
  Mars,
  MessageSquare,
  Navigation,
  Phone,
  Plus,
  Search,
  Tent,
  UserRound,
  Venus,
} from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useQuickTools } from '../../components/layout/quick-tools-context'
import { DateText } from '../../components/ui/DateText'
import { AppForm, Button, cardClassName, formShellClassName, LoadingState } from '../../components/ui/Form'
import { SmsPreviewModal } from '../../components/sms/SmsPreviewModal'
import { useSendSms } from '../../hooks/useSendSms'
import {
  FormCard,
  FormEmptyHint,
  FormFactTile,
  FormSectionTitle,
} from '../../components/ui/FormLayout'
import { api, getApiErrorMessage, getImageUrl } from '../../lib/api'
import {
  parseClipboardReceptionQuery,
  readClipboardText,
} from '../../lib/clipboard'
import { elapsedDurationParts, formatNumber, localizeDigits } from '../../lib/datetime'
import { useGeoName } from '../../lib/geo'
import type {
  PlacementStatus,
  ReceptionHousingRow,
  ReceptionPerson,
  ReceptionProfile,
  ReceptionRecord,
  ReceptionSearchResult,
  ReceptionSearchScope,
  ReceptionVisit,
  ReceptionVisitStay,
  ReservationStatus,
} from '../../types/app'
import { ReceptionKindChips } from './ReceptionKindChips'
import { ReceptionMatchModal } from './ReceptionMatchModal'
import { OpenUserPanelButton } from '../../components/auth/OpenUserPanelButton'
import { SetUserPasswordModal } from '../users/SetUserPasswordModal'
import {
  ReservationStatusBadge,
  ReservationTypeBadge,
} from '../reservations/ReservationStatusBadge'
import {
  StayAccommodationDetailsModal,
  StayTextOrLink,
  stayManager,
} from '../reservations/StayAccommodationCard'
import {
  StayAccommodationShareActions,
  buildApprovedCapacitySmsBody,
  buildPlacementStaySmsBody,
  buildStayPlaceSmsBody,
} from '../reservations/ReservationPlacementSms'
import type { SmsBodyTemplate } from '../../components/sms/SmsPreviewModal'
import { CaravanStatusBadge } from '../caravans/CaravanStatusBadge'
import {
  isReservationCodeQuery,
  normalizeReservationCode,
  ReservationCodeBadge,
} from '../reservations/ReservationCodeBadge'

type ReceptionPageCache = {
  term: string
  searched: boolean
  records: ReceptionRecord[] | null
  matchTotal: number
  resultPage: number
  resultPageSize: number
  profile: ReceptionProfile | null
  scope: ReceptionSearchScope
}

const SEARCH_PAGE_SIZE = 20

let receptionPageCache: ReceptionPageCache | null = null

function recordsFromResult(data: ReceptionSearchResult): ReceptionRecord[] {
  if (data.records?.length) return data.records
  return data.matches.map((item) => ({
    type: 'person' as const,
    id: item.id,
    title: item.fullName,
    phone: item.phone,
    nationalId: item.nationalId,
    city: item.city ?? null,
    person: item,
  }))
}

function pathForRecord(record: ReceptionRecord) {
  if (record.type === 'reservation') return `/reservations/${record.id}`
  if (record.type === 'accommodation') return `/accommodations/${record.id}`
  if (record.type === 'walkingStation') return `/base-info/walking-stations/${record.id}`
  if (record.type === 'caravan') return `/caravans/${record.id}`
  return `/base-info/benefactors/${record.id}`
}

function mergeSearchRecords(primary: ReceptionRecord[], extra: ReceptionRecord[]) {
  const seenPeople = new Set(
    primary.filter((item) => item.type === 'person').map((item) => item.id),
  )
  const seenKeys = new Set(primary.map((item) => `${item.type}:${item.id}`))
  const uniqueExtra = extra.filter((item) => {
    if (item.type === 'person' && seenPeople.has(item.id)) return false
    return !seenKeys.has(`${item.type}:${item.id}`)
  })
  return [...primary, ...uniqueExtra]
}

export function ReceptionDesk({
  variant = 'page',
  onExpandedChange,
  onNavigateAway,
}: {
  variant?: 'page' | 'modal'
  onExpandedChange?: (expanded: boolean) => void
  onNavigateAway?: () => void
}) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const navigate = useNavigate()
  const nameOf = useGeoName()
  const tools = useQuickTools()
  const navType = useNavigationType()
  const [searchParams] = useSearchParams()
  const searchRef = useRef<HTMLInputElement>(null)
  const autoQRef = useRef<string | null>(null)
  const searchInputId = variant === 'modal' ? 'reception-search-modal' : 'reception-search'
  const qParam = variant === 'page' ? searchParams.get('q')?.trim() ?? '' : ''
  const cached =
    variant === 'page' && navType === 'POP' && !qParam ? receptionPageCache : null
  const [term, setTerm] = useState(qParam || (cached?.term ?? ''))
  const [searching, setSearching] = useState(qParam.length >= 2)
  const [searched, setSearched] = useState(cached?.searched ?? false)
  const [records, setRecords] = useState<ReceptionRecord[] | null>(cached?.records ?? null)
  const [matchTotal, setMatchTotal] = useState(cached?.matchTotal ?? 0)
  const [resultPage, setResultPage] = useState(cached?.resultPage ?? 1)
  const [resultPageSize, setResultPageSize] = useState(cached?.resultPageSize ?? SEARCH_PAGE_SIZE)
  const [searchScope, setSearchScope] = useState<ReceptionSearchScope>(cached?.scope ?? 'primary')
  const [pageLoading, setPageLoading] = useState(false)
  const searchedQRef = useRef('')
  const [activeQuery, setActiveQuery] = useState('')
  const searchSeqRef = useRef(0)
  const extendedRecordsRef = useRef<ReceptionRecord[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [profile, setProfile] = useState<ReceptionProfile | null>(cached?.profile ?? null)
  const [loadingProfile, setLoadingProfile] = useState(false)

  useEffect(() => {
    if (!tools) return
    return tools.registerFocus(() => {
      setPickerOpen(false)
      const el = searchRef.current
      if (!el) return
      el.focus()
      el.select()
    })
  }, [tools])

  useEffect(() => {
    if (variant !== 'page') return
    receptionPageCache = {
      term,
      searched,
      records,
      matchTotal,
      resultPage,
      resultPageSize,
      profile,
      scope: searchScope,
    }
  }, [variant, term, searched, records, matchTotal, resultPage, resultPageSize, profile, searchScope])

  useEffect(() => {
    if (variant !== 'modal') return
    let cancelled = false
    void (async () => {
      const raw = await readClipboardText()
      if (cancelled || raw == null) return
      const value = parseClipboardReceptionQuery(raw)
      if (!value) return
      let applied = false
      setTerm((prev) => {
        if (prev.trim()) return prev
        applied = true
        return value
      })
      if (!applied) return
      requestAnimationFrame(() => {
        const el = searchRef.current
        if (!el) return
        el.focus()
        el.select()
      })
    })()
    return () => {
      cancelled = true
    }
  }, [variant])

  useEffect(() => {
    onExpandedChange?.(Boolean(profile))
  }, [onExpandedChange, profile])

  async function loadProfile(id: string) {
    setLoadingProfile(true)
    try {
      const { data } = await api.get<ReceptionProfile>(`/reception/people/${id}`)
      setProfile(data)
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common.error')))
    } finally {
      setLoadingProfile(false)
    }
  }

  function leaveTo(path: string) {
    onNavigateAway?.()
    navigate(path)
  }

  function openRecord(record: ReceptionRecord) {
    if (record.type === 'person') {
      void loadProfile(record.id)
      return
    }
    leaveTo(pathForRecord(record))
  }

  const runSearch = useCallback(
    async (
      raw: string,
      options?: {
        preferPicker?: boolean
        page?: number
        keepPicker?: boolean
        scope?: ReceptionSearchScope
      },
    ) => {
      const q = raw.trim()
      if (q.length < 2) {
        toast.error(t('reception.queryTooShort'))
        return
      }
      const page = options?.page ?? 1
      const keepPicker = Boolean(options?.keepPicker)
      const seq = keepPicker ? searchSeqRef.current : ++searchSeqRef.current
      if (!keepPicker) {
        extendedRecordsRef.current = []
        setSearching(true)
        setPickerOpen(false)
        setProfile(null)
      } else {
        setPageLoading(true)
      }
      try {
        const primary = await api.get<ReceptionSearchResult>('/reception/search', {
          params: {
            q,
            scope: 'primary',
            page,
            pageSize: SEARCH_PAGE_SIZE,
          },
        })
        if (seq !== searchSeqRef.current) return
        const data = primary.data
        let hits = recordsFromResult(data)
        if (keepPicker) {
          hits = mergeSearchRecords(hits, extendedRecordsRef.current)
        }
        searchedQRef.current = q
        setActiveQuery(q)
        setSearched(true)
        setSearchScope('primary')
        setMatchTotal(data.total)
        setResultPage(data.page ?? page)
        setResultPageSize(data.pageSize ?? SEARCH_PAGE_SIZE)
        setRecords(hits)

        if (keepPicker) {
          setPickerOpen(true)
          return
        }

        if (hits.length > 0) {
          setSearching(false)
          setPickerOpen(true)
        }

        if (page !== 1) {
          setSearching(false)
          return
        }

        const extended = await api.get<ReceptionSearchResult>('/reception/search', {
          params: { q, scope: 'extended', page: 1, pageSize: SEARCH_PAGE_SIZE },
        })
        if (seq !== searchSeqRef.current) return
        const extra = recordsFromResult(extended.data)
        extendedRecordsRef.current = extra
        setRecords((current) => {
          const base = (current ?? []).filter(
            (item) => item.type === 'person' || item.type === 'reservation',
          )
          return mergeSearchRecords(base.length ? base : recordsFromResult(data), extra)
        })

        const merged = mergeSearchRecords(recordsFromResult(data), extra)
        if (merged.length === 0) {
          setProfile(null)
          setPickerOpen(false)
          return
        }

        const otherTypes = extra.filter((item) => item.type !== 'person')
        const people = mergeSearchRecords(recordsFromResult(data), extra).filter(
          (item) => item.type === 'person',
        )
        if (
          !options?.preferPicker &&
          people.length === 1 &&
          otherTypes.length === 0 &&
          extra.every((item) => item.type === 'person') &&
          data.profile &&
          data.total === 1
        ) {
          setPickerOpen(false)
          setProfile(data.profile)
          return
        }
        if (
          !options?.preferPicker &&
          recordsFromResult(data).length === 0 &&
          extra.length === 1 &&
          extra[0].type !== 'person'
        ) {
          setPickerOpen(false)
          onNavigateAway?.()
          navigate(pathForRecord(extra[0]))
          return
        }
        setProfile(null)
        setPickerOpen(true)
      } catch (error) {
        if (seq !== searchSeqRef.current) return
        toast.error(getApiErrorMessage(error, t('common.error')))
      } finally {
        if (seq === searchSeqRef.current) {
          setSearching(false)
          setPageLoading(false)
        }
      }
    },
    [t, navigate, onNavigateAway],
  )

  useEffect(() => {
    if (variant !== 'page' || qParam.length < 2) return
    if (autoQRef.current === qParam) return
    autoQRef.current = qParam
    setTerm(qParam)
    void runSearch(qParam, { preferPicker: true })
  }, [qParam, runSearch, variant])

  async function onSearch(event: FormEvent) {
    event.preventDefault()
    await runSearch(term)
  }

  const person = profile?.person
  const empty = '—'
  const idle = !person

  const isModal = variant === 'modal'

  return (
    <div className={isModal ? 'w-full' : formShellClassName}>
      <div className={idle ? `flex flex-col justify-center ${isModal ? '' : 'min-h-[52vh]'}` : undefined}>
        <div
          className={
            isModal
              ? 'sticky top-0 z-10 bg-white pb-2'
              : 'sticky top-0 z-10 -mx-4 bg-cream-50/95 px-4 pb-3 pt-1 backdrop-blur-sm sm:-mx-8 sm:px-8'
          }
        >
          <section
            className={
              isModal ? '' : `${cardClassName} p-5 sm:p-7`
            }
          >
            <AppForm
              data-enter-immediate=""
              onSubmit={onSearch}
              autoFocusFirst
              className={isModal ? '' : 'space-y-3'}
            >
              {isModal ? (
                <label htmlFor={searchInputId} className="sr-only">
                  {t('reception.searchLabel')}
                </label>
              ) : (
                <label htmlFor={searchInputId} className="flex items-center gap-2 text-sm font-medium text-ink-900">
                  <Search className="size-4 text-teal-600" aria-hidden />
                  {t('reception.searchLabel')}
                </label>
              )}
              <div
                className={
                  isModal
                    ? 'flex items-stretch gap-2'
                    : 'flex flex-col gap-2 sm:flex-row sm:items-stretch'
                }
              >
                <div className="relative min-w-0 flex-1">
                  <Search
                    className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-teal-600 ${
                      isModal ? 'start-3 size-4' : 'start-3.5 size-5'
                    }`}
                    aria-hidden
                  />
                  <input
                    ref={searchRef}
                    id={searchInputId}
                    className={
                      isModal
                        ? 'w-full rounded-xl border border-line bg-cream-50 py-2.5 ps-9 pe-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-200'
                        : 'w-full rounded-2xl border border-line bg-cream-50 py-3.5 ps-11 pe-4 text-base text-ink-900 placeholder:text-ink-400 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-200'
                    }
                    value={term}
                    onChange={(event) => setTerm(event.target.value)}
                    onFocus={(event) => {
                      const input = event.currentTarget
                      queueMicrotask(() => {
                        if (document.activeElement === input) input.select()
                      })
                    }}
                    onClick={(event) => event.currentTarget.select()}
                    placeholder={t('reception.searchPlaceholder')}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={searching || loadingProfile}
                  className={isModal ? 'shrink-0' : 'sm:min-w-28'}
                >
                  <Search className="size-4" aria-hidden />
                  {t('common.search')}
                </Button>
              </div>
              {isModal ? null : (
                <p className="text-center text-xs leading-6 text-ink-400">{t('reception.searchHint')}</p>
              )}
            </AppForm>
          </section>
        </div>
        {idle && searched && !searching && !loadingProfile && !records?.length ? (
          <div className={isModal ? 'mt-2' : 'mt-4'}>
            <FormEmptyHint>
              {t(searchScope === 'extended' ? 'reception.noResultsExtended' : 'reception.noResults')}
            </FormEmptyHint>
          </div>
        ) : null}
        {idle && !searched && !searching && !isModal ? (
          <div className="mt-4">
            <FormEmptyHint>{t('reception.searchEmpty')}</FormEmptyHint>
          </div>
        ) : null}
      </div>

      {pickerOpen && records?.length ? (
        <ReceptionMatchModal
          records={records}
          total={matchTotal}
          page={resultPage}
          pageSize={resultPageSize}
          scope={searchScope}
          searchKey={activeQuery}
          loading={pageLoading}
          onClose={() => setPickerOpen(false)}
          onSelect={(record) => {
            setPickerOpen(false)
            openRecord(record)
          }}
          onPageChange={(nextPage) => {
            void runSearch(searchedQRef.current || term, {
              page: nextPage,
              keepPicker: true,
              preferPicker: true,
            })
          }}
        />
      ) : null}

      {searching || loadingProfile ? (
        <LoadingState variant="inline" />
      ) : profile ? (
        <div
          key={profile.person.id}
          className={`mt-2 animate-page-fade-in ${
            hasReceptionSidePanel(profile)
              ? 'grid items-start gap-3 lg:grid-cols-[minmax(16.5rem,20rem)_minmax(0,1fr)]'
              : 'max-w-lg'
          }`}
        >
          <ProfileIdentityCard
            profile={profile}
            empty={empty}
            onLeaveTo={leaveTo}
          />

          {hasReceptionSidePanel(profile) ? (
            <div className="min-w-0 space-y-3">
              {profile.caravanManager ? (
                <FormCard
                  icon={Tent}
                  title={t('reception.caravanSection')}
                  subtitle={t('reception.caravanSubtitle')}
                >
                  <div className="space-y-3 p-3 sm:p-4">
                    {profile.caravanManager.caravans.length === 0 ? (
                      <FormEmptyHint>{t('reception.noCaravans')}</FormEmptyHint>
                    ) : (
                      <ul className="overflow-hidden rounded-2xl border border-teal-100 bg-white">
                        {profile.caravanManager.caravans.map((caravan) => (
                          <li
                            key={caravan.id}
                            className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-line px-3 py-2 last:border-b-0"
                          >
                            <Link
                              to={`/caravans/${caravan.id}`}
                              className="min-w-0 flex-1 cursor-pointer text-sm font-bold leading-5 text-ink-900 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
                            >
                              {caravan.name}
                            </Link>
                            <CaravanStatusBadge status={caravan.status} isActive={caravan.isActive} />
                            <span className="text-[11px] text-ink-500">
                              {nameOf(caravan.city)}
                              {caravan.licenseNumber
                                ? ` · ${localizeDigits(caravan.licenseNumber, locale)}`
                                : ''}
                            </span>
                            <Link
                              to={`/caravans/${caravan.id}`}
                              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
                            >
                              {t('reception.openCaravan')}
                              <ExternalLink className="size-3.5" aria-hidden />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    <FormSectionTitle icon={History}>
                      {t('reception.caravanHistory')}
                    </FormSectionTitle>
                    <VisitList
                      visits={profile.caravanManager.visits}
                      emptyText={t('reception.noCaravanVisits')}
                      showApprovedCounts
                      smsPhone={profile.person.phone ?? ''}
                      highlightCode={
                        isReservationCodeQuery(term) ? normalizeReservationCode(term) : ''
                      }
                    />
                  </div>
                </FormCard>
              ) : null}

              {(profile.pilgrim?.visits.length ?? 0) > 0 ? (
                <FormCard
                  icon={UserRound}
                  title={t('reception.pilgrimSection')}
                  subtitle={t('reception.pilgrimSubtitle')}
                >
                  <div className="space-y-3 p-3 sm:p-4">
                    <FormSectionTitle icon={History}>
                      {t('reception.visitHistory')}
                    </FormSectionTitle>
                    <VisitList
                      visits={profile.pilgrim?.visits ?? []}
                      emptyText={t('reception.noVisits')}
                      showParty
                      smsPhone={profile.person.phone ?? ''}
                      highlightCode={
                        isReservationCodeQuery(term) ? normalizeReservationCode(term) : ''
                      }
                    />
                  </div>
                </FormCard>
              ) : null}

              {profile.honorary ? (
                <FormCard
                  icon={HandHeart}
                  title={t('reception.honorarySection')}
                  subtitle={t('reception.honorarySubtitle')}
                >
                  <div className="space-y-3 p-3 sm:p-4">
                    <FormSectionTitle icon={History}>
                      {t('reception.honoraryFiles')}
                    </FormSectionTitle>
                    <VisitList
                      visits={profile.honorary.visits}
                      emptyText={t('reception.noHonoraryFiles')}
                      smsPhone={profile.person.phone ?? ''}
                      highlightCode={
                        isReservationCodeQuery(term) ? normalizeReservationCode(term) : ''
                      }
                    />
                  </div>
                </FormCard>
              ) : null}

              {profile.accommodationManager ? (
                <FormCard
                  icon={Building2}
                  title={t('reception.housingSection')}
                  subtitle={t('reception.housingSubtitle')}
                >
                  <div className="space-y-4 p-3 sm:p-4">
                    <FormSectionTitle icon={Building2}>
                      {t('reception.currentHousing', {
                        year: formatNumber(profile.currentYear, locale),
                      })}
                    </FormSectionTitle>
                    {profile.accommodationManager.current.length === 0 ? (
                      <FormEmptyHint>{t('reception.noCurrentHousing')}</FormEmptyHint>
                    ) : (
                      <ul className="grid gap-3">
                        {profile.accommodationManager.current.map((row) => (
                          <li key={row.assignmentId}>
                            <HousingCard row={row} current />
                          </li>
                        ))}
                      </ul>
                    )}
                    <FormSectionTitle icon={History}>
                      {t('reception.housingHistory')}
                    </FormSectionTitle>
                    {profile.accommodationManager.history.length === 0 ? (
                      <FormEmptyHint>{t('reception.noHousingHistory')}</FormEmptyHint>
                    ) : (
                      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
                        {profile.accommodationManager.history.map((row) => (
                          <li key={row.assignmentId} className="px-4 py-3">
                            <HousingHistoryRow row={row} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </FormCard>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function hasReceptionSidePanel(profile: ReceptionProfile) {
  return Boolean(
    profile.caravanManager ||
      profile.honorary ||
      profile.accommodationManager ||
      (profile.pilgrim?.visits.length ?? 0) > 0,
  )
}

function pickReceptionSmsVisit(profile: ReceptionProfile): ReceptionVisit | null {
  const year = profile.currentYear
  const lists = [
    profile.caravanManager?.visits ?? [],
    profile.pilgrim?.visits ?? [],
    profile.honorary?.visits ?? [],
  ]
  for (const list of lists) {
    const current = list.find((item) => item.year === year)
    if (current) return current
  }
  for (const list of lists) {
    if (list[0]) return list[0]
  }
  return null
}

function visitStaySmsBody(
  visit: ReceptionVisit,
  t: (key: string, opts?: Record<string, string>) => string,
) {
  if (!visit.stays?.length) return ''
  return buildPlacementStaySmsBody(
    visit.stays.map((item) => ({
      gender: item.gender,
      accommodation: item.accommodation,
    })),
    t,
  )
}

function receptionSmsTemplates(
  visit: ReceptionVisit,
  stayBody: string,
  locale: string,
  t: (key: string, opts?: Record<string, string>) => string,
): SmsBodyTemplate[] {
  return [
    {
      id: 'approved',
      label: t('reception.smsTemplateApproved'),
      body: buildApprovedCapacitySmsBody(visit, locale, t),
    },
    {
      id: 'stay',
      label: t('reception.smsTemplateStay'),
      body: stayBody || t('reception.placementInProgress'),
    },
  ]
}

const identityActionClassName = 'w-full justify-start !px-3 !py-2 text-start'

function ProfileIdentityCard({
  profile,
  empty,
  onLeaveTo,
}: {
  profile: ReceptionProfile
  empty: string
  onLeaveTo: (path: string) => void
}) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const nameOf = useGeoName()
  const person = profile.person
  const smsVisit = pickReceptionSmsVisit(profile)
  const smsTemplates = smsVisit
    ? receptionSmsTemplates(smsVisit, visitStaySmsBody(smsVisit, t), locale, t)
    : undefined
  const sms = useSendSms()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [smsOpen, setSmsOpen] = useState(false)
  const [smsPhone, setSmsPhone] = useState('')
  const [smsBody, setSmsBody] = useState('')
  const [smsSending, setSmsSending] = useState(false)

  async function submitPassword(password: string, sendSms: boolean) {
    if (sendSms && !person.phone) {
      toast.error(t('users.phoneRequiredForSms'))
      return
    }
    setPasswordSaving(true)
    try {
      const { data } = await api.patch<{ ok: true; smsQueued: boolean }>(
        `/users/${person.id}/password`,
        { password, sendSms },
      )
      if (sendSms && data.smsQueued) {
        toast.success(t('users.passwordChangedSmsSent'))
      } else if (sendSms) {
        toast.success(t('users.passwordChanged'))
        toast.error(t('users.passwordChangedSmsFailed'))
      } else {
        toast.success(t('users.passwordChanged'))
      }
      setPasswordOpen(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common.error')))
    } finally {
      setPasswordSaving(false)
    }
  }

  function openSms() {
    setSmsPhone(person.phone ?? '')
    setSmsBody('')
    setSmsOpen(true)
  }

  async function sendIdentitySms() {
    const nextPhone = smsPhone.trim()
    const nextBody = smsBody.trim()
    if (!nextPhone) {
      toast.error(t('sms.phoneRequired'))
      return
    }
    if (!nextBody) {
      toast.error(t('sms.bodyRequired'))
      return
    }
    setSmsSending(true)
    try {
      await sms.mutateAsync({ phone: nextPhone, body: nextBody })
      toast.success(t('sms.queued'))
      setSmsOpen(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('sms.sendFailed')))
    } finally {
      setSmsSending(false)
    }
  }

  return (
    <FormCard
      icon={UserRound}
      iconContent={
        person.photoId ? (
          <img
            src={getImageUrl(person.photoId)}
            alt={person.fullName}
            className="size-full object-cover"
          />
        ) : undefined
      }
      title={
        <button
          type="button"
          className="cursor-pointer rounded-md text-start hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          onClick={() => onLeaveTo(personPath(person))}
        >
          {person.fullName}
        </button>
      }
      chips={
        <>
          <ReceptionKindChips
            kinds={person.kinds}
            roles={person.roles}
            hasHonoraryService={person.hasHonoraryService}
          />
          {person.status === 'INACTIVE' ? (
            <span className="inline-flex rounded-full bg-cream-100 px-2.5 py-1 text-[11px] font-medium text-ink-600 ring-1 ring-line">
              {t('userStatuses.INACTIVE')}
            </span>
          ) : null}
        </>
      }
    >
      <div className="space-y-3 p-3 sm:p-4">
        <div className="grid grid-cols-2 gap-1.5">
          <FormFactTile
            compact
            icon={IdCard}
            label={t('users.nationalId')}
            copyValue={person.nationalId}
            tone="teal"
          />
          <FormFactTile
            compact
            icon={Phone}
            label={t('users.phone')}
            copyValue={person.phone}
            tone="mint"
          />
          <FormFactTile
            compact
            icon={UserRound}
            label={t('users.gender')}
            value={person.gender ? t(`userGenders.${person.gender}`) : empty}
            empty={!person.gender}
            tone="ink"
          />
          <FormFactTile
            compact
            icon={MapPin}
            label={t('geo.city')}
            value={nameOf(person.city)}
            empty={!person.city}
            tone="teal"
          />
        </div>
        <div className="grid grid-cols-1 gap-2">
          <OpenUserPanelButton
            userId={person.id}
            status={person.status}
            variant="ghost"
            className={identityActionClassName}
          />
          <Button
            type="button"
            variant="ghost"
            className={identityActionClassName}
            onClick={() =>
              onLeaveTo(`/reservations/new?forUser=${encodeURIComponent(person.id)}`)
            }
          >
            <Plus className="size-4 shrink-0" aria-hidden />
            {t('reception.createVisit')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className={identityActionClassName}
            onClick={() => onLeaveTo(personPath(person))}
          >
            <UserRound className="size-4 shrink-0" aria-hidden />
            {t('reception.viewPersonalInfo')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className={identityActionClassName}
            onClick={() => setPasswordOpen(true)}
          >
            <KeyRound className="size-4 shrink-0" aria-hidden />
            {t('users.changePassword')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className={identityActionClassName}
            onClick={openSms}
          >
            <MessageSquare className="size-4 shrink-0" aria-hidden />
            {t('pilgrims.sendSms')}
          </Button>
        </div>
      </div>
      {passwordOpen ? (
        <SetUserPasswordModal
          submitting={passwordSaving}
          hasPhone={Boolean(person.phone)}
          zClassName="z-[90]"
          onClose={() => {
            if (!passwordSaving) setPasswordOpen(false)
          }}
          onSubmit={submitPassword}
        />
      ) : null}
      {smsOpen ? (
        <SmsPreviewModal
          title={t('pilgrims.sendSms')}
          phone={smsPhone}
          body={smsBody}
          sending={smsSending}
          zClassName="z-[90]"
          templates={smsTemplates}
          onPhoneChange={setSmsPhone}
          onBodyChange={setSmsBody}
          onClose={() => setSmsOpen(false)}
          onSend={sendIdentitySms}
        />
      ) : null}
    </FormCard>
  )
}

function personPath(person: ReceptionPerson) {
  const codes = new Set(person.roles.map((role) => role.code))
  if (codes.has('PILGRIM')) return `/pilgrims/${person.id}`
  if (codes.has('CARAVAN_MANAGER')) return `/caravan-managers/${person.id}`
  if (codes.has('ACCOMMODATION_MANAGER')) {
    return `/accommodation-managers/${person.id}`
  }
  return `/users/${person.id}`
}

function isPlacementPending(
  status: ReservationStatus | undefined,
  placementStatus: PlacementStatus | null | undefined,
  stays: ReceptionVisitStay[],
) {
  if (stays.length) return false
  if (status !== 'COMPLETED') return false
  return placementStatus === 'PENDING' || placementStatus === 'PARTIAL'
}

function elapsedSinceLabel(
  fromIso: string,
  locale: string,
  t: (key: string, options?: { count?: string }) => string,
  nowMs: number,
) {
  const parts = elapsedDurationParts(fromIso, nowMs)
  if (!parts) return ''
  const n = (value: number) => formatNumber(value, locale)
  const chunks: string[] = []
  if (parts.days > 0) chunks.push(t('reservations.elapsedDay', { count: n(parts.days) }))
  if (parts.hours > 0) chunks.push(t('reservations.elapsedHour', { count: n(parts.hours) }))
  if (parts.minutes > 0) chunks.push(t('reservations.elapsedMinute', { count: n(parts.minutes) }))
  if (!chunks.length) chunks.push(t('reservations.elapsedSecond', { count: n(parts.seconds) }))
  return chunks.join(t('reservations.elapsedJoin'))
}

function PlacementPendingBox({ completedAt }: { completedAt: string | null }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    if (!completedAt) return
    const id = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [completedAt])

  const duration = completedAt ? elapsedSinceLabel(completedAt, locale, t, nowMs) : ''

  return (
    <div
      className="wizard-step-blink wizard-step-blink-waiting mt-2 rounded-2xl border border-gold-300 bg-gradient-to-e from-gold-50 via-white to-white px-3 py-3"
      role="status"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gold-500 text-white shadow-[0_6px_14px_rgba(196,146,26,0.28)]">
          <Hourglass className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-gold-700">{t('reception.placementInProgress')}</p>
          {duration ? (
            <p className="mt-0.5 text-xs font-medium text-ink-600">
              {t('reception.placementWaitElapsed', { duration })}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function VisitStays({
  visit,
  smsPhone,
}: {
  visit: ReceptionVisit
  smsPhone: string
}) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const stays = visit.stays ?? []
  const year = visit.year
  const [openId, setOpenId] = useState<string | null>(null)
  const open = stays.find((item) => item.id === openId) ?? null
  const rows: Array<ReceptionVisitStay | null> = stays.length ? stays : [null]

  if (isPlacementPending(visit.status, visit.placementStatus, stays)) {
    return <PlacementPendingBox completedAt={visit.completedAt} />
  }

  return (
    <>
      <div className="mt-2 space-y-1.5">
        {rows.map((stay) => (
          <div
            key={stay?.id ?? 'empty'}
            className="relative z-[2] flex min-w-0 flex-col gap-2 rounded-2xl border border-teal-100 bg-teal-50/60 p-2 sm:flex-row sm:items-start"
          >
            <div className="grid min-w-0 w-full flex-1 grid-cols-1 gap-1.5 sm:grid-cols-2">
              {stay ? (
                <VisitStayFields stay={stay} />
              ) : (
                <FormFactTile
                  compact
                  icon={Building2}
                  label={t('reception.stay')}
                  value="—"
                  empty
                  tone="teal"
                />
              )}
            </div>
            {stay ? (
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5 max-sm:w-full">
                <Button
                  type="button"
                  variant="ghost"
                  className="max-sm:!size-9 max-sm:!gap-0 max-sm:!p-0"
                  aria-label={t('reception.stayDetails')}
                  title={t('reception.stayDetails')}
                  onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    setOpenId(stay.id)
                  }}
                >
                  <Eye className="size-4" aria-hidden />
                  <span className="hidden sm:inline">{t('reception.stayDetails')}</span>
                </Button>
                <StayAccommodationShareActions
                  appearance="icons"
                  phone={smsPhone}
                  body={buildStayPlaceSmsBody(stay.accommodation, t, stay.gender)}
                  templates={receptionSmsTemplates(
                    visit,
                    buildStayPlaceSmsBody(stay.accommodation, t, stay.gender),
                    locale,
                    t,
                  )}
                />
              </div>
            ) : null}
          </div>
        ))}
      </div>
      {open ? (
        <StayAccommodationDetailsModal
          place={open.accommodation}
          name={open.accommodation.name}
          tone={open.gender === 'FEMALE' ? 'mint' : 'teal'}
          manager={stayManager(open.accommodation, year)}
          smsPhone={smsPhone}
          smsGender={open.gender}
          smsTemplates={receptionSmsTemplates(
            visit,
            buildStayPlaceSmsBody(open.accommodation, t, open.gender),
            locale,
            t,
          )}
          onClose={() => setOpenId(null)}
        />
      ) : null}
    </>
  )
}

function VisitStayFields({ stay }: { stay: ReceptionVisitStay }) {
  const { t } = useTranslation()
  const place = stay.accommodation
  const neshan = place.neshanAddress?.trim() ?? ''
  return (
    <>
      <FormFactTile
        compact
        icon={Building2}
        label={t('accommodations.name')}
        value={place.name}
        tone="teal"
      />
      <FormFactTile
        compact
        icon={MapPin}
        label={t('accommodations.address')}
        value={place.address?.trim() || '—'}
        empty={!place.address?.trim()}
        tone="mint"
      />
      <FormFactTile
        compact
        icon={Phone}
        label={t('accommodations.phone')}
        copyValue={place.phone}
        empty={!place.phone?.trim()}
        tone="teal"
      />
      <FormFactTile
        compact
        icon={Navigation}
        label={t('accommodations.neshanAddress')}
        value={neshan ? <StayTextOrLink value={neshan} /> : '—'}
        empty={!neshan}
        tone="mint"
      />
    </>
  )
}

function VisitList({
  visits,
  emptyText,
  showApprovedCounts = false,
  showParty = false,
  highlightCode = '',
  smsPhone = '',
}: {
  visits: ReceptionVisit[]
  emptyText: string
  showApprovedCounts?: boolean
  showParty?: boolean
  highlightCode?: string
  smsPhone?: string
}) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const nameOf = useGeoName()
  if (!visits.length) {
    return <FormEmptyHint>{emptyText}</FormEmptyHint>
  }
  return (
    <ul
      className={
        showApprovedCounts
          ? 'space-y-2'
          : 'divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white'
      }
    >
      {visits.map((visit) => {
        const originName = visit.originCity ? nameOf(visit.originCity) : ''
        const routeName = visit.walkingRoute?.name?.trim() ?? ''
        const caravanName = visit.partyName?.trim() ?? ''
        const managerName = visit.caravanManagerName?.trim() ?? ''
        const managerPhone = visit.caravanManagerPhone?.trim() ?? ''
        const hasParty = showParty && Boolean(caravanName || managerName || managerPhone)
        const hasMeta =
          Boolean(visit.stayStartDate) ||
          Boolean(visit.stayEndDate) ||
          Boolean(visit.walkingStartDate) ||
          Boolean(originName) ||
          Boolean(routeName) ||
          hasParty ||
          (showApprovedCounts && Boolean(caravanName))
        const highlighted = Boolean(highlightCode && visit.code === highlightCode)
        return (
          <li
            key={visit.id}
            className={
              showApprovedCounts
                ? `relative min-w-0 cursor-pointer rounded-2xl border px-4 py-2.5 transition ${
                    highlighted
                      ? 'border-teal-400 bg-teal-50 shadow-[0_4px_12px_rgba(46,189,182,0.16)]'
                      : 'border-teal-100 bg-white hover:border-teal-400 hover:bg-teal-50/50 hover:shadow-[0_4px_12px_rgba(46,189,182,0.16)]'
                  }`
                : `relative px-4 py-2.5 ${highlighted ? 'bg-teal-50' : ''}`
            }
          >
            {showApprovedCounts ? (
              <Link
                to={`/reservations/${visit.id}`}
                aria-label={t('reception.openReservation')}
                className="absolute inset-0 z-[1] cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
              />
            ) : null}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <ReservationCodeBadge
                code={visit.code}
                size="lg"
                highlighted={highlighted}
              />
              <p className="text-sm font-medium text-ink-500">
                {formatNumber(visit.year, locale)}
              </p>
              <ReservationTypeBadge type={visit.type} />
              <ReservationStatusBadge status={visit.status} />
              {visit.status === 'COMPLETED' && visit.completedAt ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-100 px-2.5 py-0.5 text-xs font-semibold text-mint-700">
                  <CalendarRange className="size-3 shrink-0" aria-hidden />
                  <span className="font-medium text-mint-800/80">
                    {t('reception.completedAt')}
                  </span>
                  <DateText value={visit.completedAt} withTime />
                </span>
              ) : null}
              {showApprovedCounts ? null : (
                <span className="min-w-0 flex-1 text-sm text-ink-600">
                  {visit.partyName ?? '—'}
                </span>
              )}
              {showApprovedCounts ? (
                <div className="ms-auto flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="grid grid-cols-[auto_auto_auto] items-center gap-x-3 gap-y-3 text-xs font-medium text-ink-800">
                    <span className="font-normal text-ink-500">
                      {t('reception.approvedLabel')}
                    </span>
                    <HeadcountCell
                      gender="male"
                      count={visit.maleCount ?? 0}
                      locale={locale}
                    />
                    <HeadcountCell
                      gender="female"
                      count={visit.femaleCount}
                      locale={locale}
                    />
                    <span className="font-normal text-ink-500">
                      {t('reception.requestedLabel')}
                    </span>
                    <HeadcountCell
                      gender="male"
                      count={visit.requestedMaleCount ?? 0}
                      locale={locale}
                    />
                    <HeadcountCell
                      gender="female"
                      count={visit.requestedFemaleCount ?? 0}
                      locale={locale}
                    />
                  </span>
                </div>
              ) : (
                <span className="text-xs text-ink-500">
                  {t('reception.peopleCount', { count: formatNumber(visit.totalCount, locale) })}
                </span>
              )}
              {showApprovedCounts ? null : (
                <Link
                  to={`/reservations/${visit.id}`}
                  className="inline-flex items-center gap-1 text-sm font-bold text-teal-700 hover:text-teal-800"
                >
                  {t('reception.openReservation')}
                  <ExternalLink className="size-3.5" aria-hidden />
                </Link>
              )}
            </div>
            {hasMeta ? (
              <div className="mt-2 space-y-1.5">
                <div
                  className={`grid gap-1.5 ${
                    showApprovedCounts && caravanName
                      ? 'sm:grid-cols-2 xl:grid-cols-4'
                      : 'sm:grid-cols-3'
                  }`}
                >
                  {showApprovedCounts && caravanName ? (
                    <FormFactTile
                      compact
                      icon={Tent}
                      label={t('reservations.caravan')}
                      value={caravanName}
                      tone="ink"
                    />
                  ) : null}
                  <FormFactTile
                    compact
                    icon={CalendarRange}
                    label={t('reservations.walkingStartDate')}
                    value={
                      visit.walkingStartDate ? (
                        <DateText value={visit.walkingStartDate} />
                      ) : (
                        '—'
                      )
                    }
                    empty={!visit.walkingStartDate}
                    tone="ink"
                  />
                  <FormFactTile
                    compact
                    icon={CalendarRange}
                    label={t('reservations.stayStartDate')}
                    value={
                      visit.stayStartDate ? <DateText value={visit.stayStartDate} /> : '—'
                    }
                    empty={!visit.stayStartDate}
                    tone="teal"
                  />
                  <FormFactTile
                    compact
                    icon={CalendarRange}
                    label={t('reception.stayEndDate')}
                    value={
                      visit.stayEndDate ? <DateText value={visit.stayEndDate} /> : '—'
                    }
                    empty={!visit.stayEndDate}
                    tone="mint"
                  />
                </div>
                {originName || routeName || hasParty ? (
                  <div className="grid gap-1.5 sm:grid-cols-3">
                    {originName ? (
                      <FormFactTile
                        compact
                        icon={MapPin}
                        label={t('reservations.originCity')}
                        value={originName}
                        tone="teal"
                      />
                    ) : null}
                    {routeName ? (
                      <FormFactTile
                        compact
                        icon={Footprints}
                        label={t('reservations.walkingRoute')}
                        value={routeName}
                        tone="mint"
                      />
                    ) : null}
                    {hasParty && caravanName ? (
                      <Link
                        to={`/reservations/${visit.id}`}
                        className="block cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
                      >
                        <FormFactTile
                          compact
                          icon={Tent}
                          label={t('reservations.caravan')}
                          value={caravanName}
                          tone="ink"
                          className="transition hover:ring-2 hover:ring-teal-200"
                        />
                      </Link>
                    ) : null}
                    {hasParty && managerName ? (
                      <FormFactTile
                        compact
                        icon={UserRound}
                        label={t('reservations.caravanManager')}
                        value={managerName}
                        tone="teal"
                      />
                    ) : null}
                    {hasParty && managerPhone ? (
                      <FormFactTile
                        compact
                        icon={Phone}
                        label={t('reception.caravanManagerPhone')}
                        copyValue={managerPhone}
                        tone="mint"
                      />
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}
            <VisitStays
              visit={visit}
              smsPhone={visit.caravanManagerPhone?.trim() || smsPhone}
            />
          </li>
        )
      })}
    </ul>
  )
}

function HeadcountCell({
  gender,
  count,
  locale,
}: {
  gender: 'male' | 'female'
  count: number
  locale: string
}) {
  const { t } = useTranslation()
  const male = gender === 'male'
  const Icon = male ? Mars : Venus
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex min-w-8 items-center justify-center rounded-full px-2 py-0.5 text-sm font-semibold tabular-nums ${
          male
            ? 'bg-teal-50 text-teal-800 ring-1 ring-teal-100'
            : 'bg-mint-50 text-mint-600 ring-1 ring-mint-100'
        }`}
      >
        {formatNumber(count, locale)}
      </span>
      <Icon
        className={`size-3.5 ${male ? 'text-teal-600' : 'text-mint-600'}`}
        aria-hidden
      />
      <span className="font-normal text-ink-600">
        {t(male ? 'reception.countMale' : 'reception.countFemale')}
      </span>
    </span>
  )
}

function HousingCard({ row, current }: { row: ReceptionHousingRow; current?: boolean }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const nameOf = useGeoName()
  const acc = row.accommodation
  const cap = acc.maleCapacity + acc.femaleCapacity
  const assigned = acc.assignedMaleCapacity + acc.assignedFemaleCapacity
  return (
    <article
      className={`rounded-2xl border p-4 ${
        current
          ? 'border-mint-100 bg-gradient-to-b from-mint-50 to-white'
          : 'border-line bg-white'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-ink-900">{acc.name}</p>
          <p className="mt-1 text-xs text-ink-500">
            {nameOf(acc.type)} · {t(`genderTypes.${acc.genderType}`)}
            {acc.city ? ` · ${nameOf(acc.city)}` : ''}
          </p>
        </div>
        {row.isPrimary ? (
          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-teal-800 ring-1 ring-teal-100">
            {t('reception.primaryManager')}
          </span>
        ) : null}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <MiniStat
          label={t('reception.capacity')}
          value={`${formatNumber(acc.maleCapacity, locale)} / ${formatNumber(acc.femaleCapacity, locale)}`}
        />
        <MiniStat
          label={t('reception.assigned')}
          value={`${formatNumber(assigned, locale)}${cap ? ` / ${formatNumber(cap, locale)}` : ''}`}
        />
        <MiniStat
          label={t('reception.iceVouchers')}
          value={t('reception.molds', { count: formatNumber(row.iceMoldCount, locale) })}
        />
      </div>
      <Link
        to={`/accommodations/${acc.id}`}
        className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800"
      >
        {t('reception.openAccommodation')}
        <ExternalLink className="size-3.5" aria-hidden />
      </Link>
    </article>
  )
}

function HousingHistoryRow({ row }: { row: ReceptionHousingRow }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const nameOf = useGeoName()
  const acc = row.accommodation
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="w-16 font-semibold text-ink-900">{formatNumber(row.year, locale)}</p>
      <p className="min-w-0 flex-1 font-medium text-ink-800">{acc.name}</p>
      <span className="text-xs text-ink-500">{nameOf(acc.type)}</span>
      {row.isPrimary ? (
        <span className="text-[11px] text-teal-700">{t('reception.primaryManager')}</span>
      ) : null}
      <span className="text-xs text-ink-500">
        {t('reception.iceVouchers')}{' '}
        {t('reception.molds', { count: formatNumber(row.iceMoldCount, locale) })}
      </span>
      <Link
        to={`/accommodations/${acc.id}`}
        className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800"
      >
        {t('reception.openAccommodation')}
        <ExternalLink className="size-3.5" aria-hidden />
      </Link>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-[11px] text-ink-500">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-ink-900">{value}</p>
    </div>
  )
}

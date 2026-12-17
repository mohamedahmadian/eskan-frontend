import {
  Ban,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  FileBadge,
  FileCheck2,
  Gauge,
  HeartHandshake,
  IdCard,
  Mars,
  User,
  Users,
  Venus,
  Footprints,
  MapPin,
  Trash2,
  Ticket,
  type LucideIcon,
} from 'lucide-react'
import axios from 'axios'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Trans, useTranslation } from 'react-i18next'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../../auth/AuthProvider'
import {
  AppForm,
  Button,
  LoadingState,
  PageHeader,
  cardClassName,
  userFormShellClassName,
} from '../../components/ui/Form'
import { FormMetaChip } from '../../components/ui/FormLayout'
import { api, getApiErrorMessage } from '../../lib/api'
import { addDaysIso, currentPersianYear, formatNumber, localizeDigits } from '../../lib/datetime'
import { isIranCountry, useGeoName } from '../../lib/geo'
import { isCaravanManager } from '../../lib/roles'
import {
  caravanStatuses,
  type Country,
  type ManagedUser,
  type Paginated,
  type ReceptionCapacity,
  type ReceptionCapacitySlice,
  type ReceptionSettings,
  type Reservation,
  type ReservationStatus,
  type ReservationType,
  type WalkingRoute,
} from '../../types/app'
import { useCaravanNewHeadcountLimit } from './caravan-headcount-limit'
import {
  CAPACITY_WARNING_RATIO,
  capacityKey,
  createWizardPath,
  isInactiveReservationStatus,
  isOwnerCreateDraft,
  partyMaxSize,
  isReceptionTypeAvailable,
  leaderCountError,
  partyLeaderGender,
  pilgrimOriginCountryId,
} from './reservation-steps'
import {
  ReceptionRulesModal,
  ReceptionTypeIntro,
  settingsRulesKey,
  splitMultilineItems,
} from './ReceptionTypeContent'
import { ReservationCountFields } from './ReservationCountFields'
import {
  createReservationParty,
  emptyPartyDraft,
  partyDraftError,
  ReservationPartyFields,
  shouldPickCaravanManager,
  type PartyDraft,
  type PartyKind,
} from './ReservationPartyFields'
import {
  travelDatesError,
  OccasionStayHint,
  ReservationTravelInfoFields,
  ReservationApplicantFields,
  walkingRouteOriginError,
  focusWalkingRouteField,
  type TravelValues,
} from './ReservationTravelFields'
import {
  fetchSubjectReservationSpans,
} from './reservation-date-overlap'
import { ReservationCaravanLicenseStep, type CaravanPermitDraft } from './ReservationCaravanLicenseStep'
import {
  emptyManagerProfileDraft,
  isManagerProfileComplete,
  managerProfileError,
  ReservationManagerProfileStep,
  type ManagerProfileDraft,
} from './ReservationManagerProfileStep'
import { StepProgressChart } from './StepProgressChart'
import { ReservationCodeBadge } from './ReservationCodeBadge'
import { useDeleteOwnerDraft } from './useDeleteOwnerDraft'

const defaultTypes: ReservationType[] = ['INDIVIDUAL', 'GROUP', 'CARAVAN']
const caravanManagerTypes: ReservationType[] = ['CARAVAN', 'INDIVIDUAL', 'GROUP']
const typeCardHoverClass =
  'hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-[0_18px_40px_rgba(46,189,182,0.28),0_0_0_4px_rgba(255,255,255,0.95),0_0_0_7px_rgba(46,189,182,0.35)]'
const typeIcons = { INDIVIDUAL: User, GROUP: Users, CARAVAN: Footprints }

type CreateStep = 'type' | 'party' | 'count' | 'dates' | 'services' | 'license' | 'manager'
type CreateStepOptions = {
  skipCaravanParty?: boolean
  skipType?: boolean
  skipLicense?: boolean
  includeManager?: boolean
}
const individualCreateSteps: CreateStep[] = ['type', 'dates', 'services']
const groupCreateSteps: CreateStep[] = ['type', 'party', 'count', 'dates', 'services']
const caravanCreateSteps: CreateStep[] = ['type', 'party', 'count', 'dates', 'services', 'license']
const caravanCreateStepsWithoutParty: CreateStep[] = ['type', 'count', 'dates', 'services', 'license']

type MineCaravan = {
  id: string
  name: string
  walkingRouteId?: string | null
  maleCount?: number
  femaleCount?: number
}

type OpenReservation = {
  id: string
  code: string
  status: ReservationStatus
  returnedToStatus?: ReservationStatus | null
  createdById: string
}

function blocksNewReservation(open: OpenReservation | null | undefined): open is OpenReservation {
  return Boolean(open && open.id && !isInactiveReservationStatus(open.status))
}

function reservationFromConflict(error: unknown): OpenReservation | null {
  if (!axios.isAxiosError(error) || error.response?.status !== 409) return null
  const data = error.response.data
  if (!data || typeof data !== 'object') return null
  const body = data as Record<string, unknown>
  if (typeof body.reservationId !== 'string' || !body.reservationId) return null
  if (typeof body.status !== 'string') return null
  if (isInactiveReservationStatus(body.status as ReservationStatus)) return null
  return {
    id: body.reservationId,
    code: typeof body.code === 'string' ? body.code : '',
    status: body.status as ReservationStatus,
    returnedToStatus:
      typeof body.returnedToStatus === 'string'
        ? (body.returnedToStatus as ReservationStatus)
        : null,
    createdById: typeof body.createdById === 'string' ? body.createdById : '',
  }
}

async function fetchMyCaravans(userId?: string) {
  const { data } = await api.get<Paginated<MineCaravan>>('/caravans/mine', {
    params: {
      pageSize: 100,
      status: caravanStatuses.ACTIVE,
      ...(userId ? { userId } : {}),
    },
  })
  return data.items
}

function stepsForCreateType(
  type: ReservationType | '',
  options: CreateStepOptions = {},
): CreateStep[] {
  const list =
    type === 'CARAVAN'
      ? options.skipCaravanParty
        ? [...caravanCreateStepsWithoutParty]
        : [...caravanCreateSteps]
      : type === 'GROUP'
        ? [...groupCreateSteps]
        : [...individualCreateSteps]
  const filtered = list.filter((item) => {
    if (options.skipType && item === 'type') return false
    if (options.skipLicense && item === 'license') return false
    return true
  })
  if (options.includeManager) filtered.push('manager')
  return filtered
}

const createStepIcons: Record<CreateStep, LucideIcon> = {
  type: Users,
  party: Users,
  count: User,
  dates: Calendar,
  services: HeartHandshake,
  license: FileBadge,
  manager: IdCard,
}

function stayDatesFromOccasions(
  settings?: Pick<ReceptionSettings, 'prophetDemiseDate' | 'imamRezaMartyrdomDate'> | null,
) {
  const stayStartDate = settings?.prophetDemiseDate
    ? addDaysIso(settings.prophetDemiseDate, -1)
    : ''
  return {
    stayStartDate,
    stayEndDate: settings?.imamRezaMartyrdomDate ?? '',
    walkingStartDate: stayStartDate ? addDaysIso(stayStartDate, -3) : '',
  }
}

function withDefaultStayDates(
  values: TravelValues,
  settings?: Pick<ReceptionSettings, 'prophetDemiseDate' | 'imamRezaMartyrdomDate'> | null,
): TravelValues {
  const defaults = stayDatesFromOccasions(settings)
  const stayStartDate = values.stayStartDate || defaults.stayStartDate
  const stayEndDate = values.stayEndDate || defaults.stayEndDate
  const walkingStartDate = values.walkingStartDate || defaults.walkingStartDate
  if (
    stayStartDate === values.stayStartDate &&
    stayEndDate === values.stayEndDate &&
    walkingStartDate === values.walkingStartDate
  ) {
    return values
  }
  return { ...values, stayStartDate, stayEndDate, walkingStartDate }
}

const emptyTravel = (): TravelValues => ({
  provinceId: '',
  originCityId: '',
  walkingRouteId: '',
    stayStartDate: '',
    stayEndDate: '',
    walkingStartDate: '',
    arrivalPeriod: 'AFTER_NOON',
  maleCount: '0',
  femaleCount: '0',
  requestedMaleCount: '0',
  requestedFemaleCount: '0',
  caravanId: '',
  groupId: '',
  requestsAccommodation: true,
  requestsBus: true,
  requestsSimCard: false,
  requestsBankCard: false,
  specialServices: '',
})

function countsForIndividualGender(gender: 'MALE' | 'FEMALE' | null | undefined) {
  if (gender === 'MALE') return { maleCount: '1', femaleCount: '0' }
  if (gender === 'FEMALE') return { maleCount: '0', femaleCount: '1' }
  return { maleCount: '0', femaleCount: '0' }
}

function countsFromParty(item?: {
  maleCount?: number | null
  femaleCount?: number | null
} | null) {
  if (!item) return null
  if (item.maleCount == null && item.femaleCount == null) return null
  const male = String(item.maleCount ?? 0)
  const female = String(item.femaleCount ?? 0)
  return {
    maleCount: male,
    femaleCount: female,
    requestedMaleCount: male,
    requestedFemaleCount: female,
  }
}

function permitFromReservation(reservation: Reservation): CaravanPermitDraft {
  if (reservation.permitSource === 'CONFIRMED') {
    return { source: 'CONFIRMED', issuedLicenseId: '', permitImageId: '' }
  }
  if (reservation.permitSource === 'ISSUED_LICENSE' && reservation.issuedLicenseId) {
    return {
      source: 'ISSUED_LICENSE',
      issuedLicenseId: reservation.issuedLicenseId,
      permitImageId: '',
    }
  }
  if (reservation.permitSource === 'UPLOAD' && reservation.permitImageId) {
    return {
      source: 'UPLOAD',
      issuedLicenseId: '',
      permitImageId: reservation.permitImageId,
    }
  }
  return { source: '', issuedLicenseId: '', permitImageId: '' }
}

function valuesFromReservation(reservation: Reservation): TravelValues {
  const male = String(reservation.requestedMaleCount || reservation.maleCount || 0)
  const female = String(reservation.requestedFemaleCount || reservation.femaleCount || 0)
  return {
    provinceId: reservation.originCity?.provinceId || '',
    originCityId: reservation.originCity?.id ?? '',
    walkingRouteId: reservation.walkingRoute?.id ?? '',
    stayStartDate: reservation.stayStartDate ?? '',
    stayEndDate: reservation.stayEndDate ?? '',
    walkingStartDate: reservation.walkingStartDate ?? '',
    arrivalPeriod: reservation.arrivalPeriod ?? 'AFTER_NOON',
    maleCount: male,
    femaleCount: female,
    requestedMaleCount: male,
    requestedFemaleCount: female,
    caravanId: reservation.caravan?.id ?? reservation.caravanId ?? '',
    groupId: reservation.group?.id ?? reservation.groupId ?? '',
    requestsAccommodation: reservation.requestsAccommodation ?? true,
    requestsBus: reservation.requestsBus ?? true,
    requestsSimCard: reservation.requestsSimCard ?? false,
    requestsBankCard: reservation.requestsBankCard ?? false,
    specialServices: reservation.specialServices ?? '',
  }
}

function inferCreateStep(
  type: ReservationType,
  values: TravelValues,
  permit: CaravanPermitDraft,
  savedStep?: string | null,
  options: CreateStepOptions = {},
): CreateStep {
  const steps = stepsForCreateType(type, options)
  let requestedStep = savedStep
  if (requestedStep && !steps.includes(requestedStep as CreateStep)) {
    if (requestedStep === 'type') requestedStep = steps[0]
    else if (requestedStep === 'party') requestedStep = 'count'
    else if (requestedStep === 'count') requestedStep = 'dates'
    else if (requestedStep === 'license') requestedStep = steps[steps.length - 1]
  }
  if (requestedStep && steps.includes(requestedStep as CreateStep)) {
    return requestedStep as CreateStep
  }
  for (const item of steps) {
    if (item === 'type') continue
    if (item === 'party') {
      const partyId = type === 'CARAVAN' ? values.caravanId : values.groupId
      if (!partyId) return 'party'
      continue
    }
    if (item === 'count') {
      const male = Number(values.maleCount) || 0
      const female = Number(values.femaleCount) || 0
      if (male + female <= 0) return 'count'
      continue
    }
    if (item === 'dates') {
      if (!values.stayStartDate || !values.stayEndDate) return 'dates'
      continue
    }
    if (item === 'services') continue
    if (item === 'license' && !permit.source) return 'license'
  }
  return steps[steps.length - 1]
}

function furtherCreateStep(
  type: ReservationType | '',
  a: CreateStep,
  b: CreateStep,
  options: CreateStepOptions = {},
): CreateStep {
  if (!type) return a
  const list = stepsForCreateType(type, options)
  const aIndex = list.indexOf(a)
  const bIndex = list.indexOf(b)
  if (aIndex < 0) return bIndex >= 0 ? b : (list[0] ?? a)
  if (bIndex < 0) return a
  return aIndex >= bIndex ? a : b
}

function createStepTitle(
  item: CreateStep,
  type: ReservationType | '',
  translate: (key: string) => string,
) {
  if (item === 'party') {
    return translate(
      type === 'CARAVAN' ? 'reservations.createSteps.caravan' : 'reservations.createSteps.group',
    )
  }
  return translate(`reservations.createSteps.${item}`)
}

function savedThroughCreateStep(
  step: CreateStep,
  maxReached: CreateStep,
  steps: CreateStep[],
): CreateStep | null {
  const stepIndex = steps.indexOf(step)
  const maxIndex = steps.indexOf(maxReached)
  if (stepIndex < 0) return null
  if (maxIndex > stepIndex) return steps[maxIndex] ?? null
  if (stepIndex <= 0) return null
  return steps[stepIndex - 1] ?? null
}

export function ReservationCreatePage() {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const nameOf = useGeoName()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const draftParam = searchParams.get('draft') ?? ''
  const forUserParam = searchParams.get('forUser') ?? ''
  const createBase = location.pathname.startsWith('/reservations')
    ? '/reservations'
    : '/my-reservations'
  const isAdminCreate = createBase === '/reservations'
  const { user, refresh } = useAuth()
  const year = currentPersianYear()
  const yearLabel = formatNumber(year, locale)
  const types = isAdminCreate
    ? defaultTypes
    : isCaravanManager(user)
      ? caravanManagerTypes
      : defaultTypes
  const [step, setStep] = useState<CreateStep>('type')
  const [maxReachedStep, setMaxReachedStep] = useState<CreateStep>('type')
  const [type, setType] = useState<ReservationType | ''>('')
  const [draftId, setDraftId] = useState(draftParam)
  const [draftYear, setDraftYear] = useState(year)
  const [values, setValues] = useState<TravelValues>(() => emptyTravel())
  const [partyDraft, setPartyDraft] = useState<PartyDraft>(() => emptyPartyDraft(null))
  const [permitDraft, setPermitDraft] = useState<CaravanPermitDraft>({
    source: '',
    issuedLicenseId: '',
    permitImageId: '',
  })
  const [managerDraft, setManagerDraft] = useState<ManagerProfileDraft>(emptyManagerProfileDraft)
  const [managerPhotoUploading, setManagerPhotoUploading] = useState(false)
  const [managerProfileSaved, setManagerProfileSaved] = useState(false)
  const managerDirtyRef = useRef(false)
  const pendingTravelValuesRef = useRef<TravelValues | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [rulesModalOpen, setRulesModalOpen] = useState(false)
  const [pickedCaravan, setPickedCaravan] = useState<{ id: string; name: string } | null>(null)
  const [caravanTypeBlocked, setCaravanTypeBlocked] = useState(false)
  const [draftHydrated, setDraftHydrated] = useState(!draftParam)
  const queryClient = useQueryClient()
  const deleteDraft = useDeleteOwnerDraft()
  const reservationYear = draftId ? draftYear : year
  const myCaravansQuery = useQuery({
    queryKey: ['caravans', 'mine', 'lookup', caravanStatuses.ACTIVE],
    enabled: !isAdminCreate,
    queryFn: () => fetchMyCaravans(),
  })
  const soleCaravan =
    !isAdminCreate && myCaravansQuery.data?.length === 1 ? myCaravansQuery.data[0] : null
  const skipCaravanParty = Boolean(soleCaravan)
  const countries = useQuery({
    queryKey: ['countries', 'lookup'],
    queryFn: async () => {
      const { data } = await api.get<Country[]>('/countries', { params: { activeOnly: true } })
      return data
    },
  })
  const iranId = countries.data?.find((item) => item.iso2 === 'IR')?.id ?? ''

  const draftQuery = useQuery({
    queryKey: ['reservations', draftParam, 'create-draft'],
    enabled: Boolean(draftParam),
    retry: false,
    queryFn: async () => {
      const { data } = await api.get<Reservation>(`/reservations/${draftParam}`)
      return data
    },
  })

  const forUserId =
    forUserParam ||
    (isAdminCreate ? draftQuery.data?.createdBy?.id ?? '' : '') ||
    ''
  const openSubjectId = isAdminCreate ? forUserId : (user?.id ?? '')
  const openReservationQuery = useQuery({
    queryKey: ['reservations', 'open', openSubjectId, year],
    enabled: !draftParam && Boolean(openSubjectId),
    refetchOnMount: 'always',
    queryFn: async () => {
      const { data } = await api.get<OpenReservation | null>('/reservations/open', {
        params: isAdminCreate ? { userId: openSubjectId, year } : { year },
      })
      return data
    },
  })
  const openCheckPending =
    !draftParam && Boolean(openSubjectId) && !openReservationQuery.isFetched
  const openReservation =
    !openCheckPending && blocksNewReservation(openReservationQuery.data)
      ? openReservationQuery.data
      : null
  const openRedirectedRef = useRef(false)
  const openingExistingRef = useRef<string | null>(null)

  function showOpenReservation(open: OpenReservation, notice: boolean) {
    const subjectId = isAdminCreate ? forUserId : user?.id
    const continueOwnDraft =
      isOwnerCreateDraft(open) && Boolean(subjectId) && open.createdById === subjectId
    if (notice) toast.success(t('reservations.openedExisting'))
    if (continueOwnDraft) {
      openingExistingRef.current = open.id
      setDraftId(open.id)
      setDraftHydrated(false)
      navigate(
        createWizardPath(open.id, createBase, isAdminCreate ? forUserId || undefined : undefined),
        { replace: true },
      )
      return
    }
    navigate(`${createBase}/${open.id}`, { replace: true })
  }

  useEffect(() => {
    if (draftParam) {
      openRedirectedRef.current = false
      return
    }
    if (!openReservation || openRedirectedRef.current) return
    openRedirectedRef.current = true
    showOpenReservation(openReservation, false)
    // showOpenReservation is recreated each render; the ref guards a second redirect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    createBase,
    draftParam,
    forUserId,
    isAdminCreate,
    navigate,
    openReservation,
    user?.id,
  ])

  useEffect(() => {
    if (!isAdminCreate) return
    if (draftParam || forUserParam) return
    navigate('/reservations', { replace: true })
  }, [isAdminCreate, draftParam, forUserParam, navigate])

  const forUserQuery = useQuery({
    queryKey: ['users', forUserId, 'create-on-behalf'],
    enabled: Boolean(forUserId) && isAdminCreate,
    queryFn: async () => {
      const { data } = await api.get<ManagedUser>(`/users/${forUserId}`)
      return data
    },
  })

  const subject =
    isAdminCreate && forUserQuery.data
      ? forUserQuery.data
      : !isAdminCreate
        ? user
        : null
  const pilgrimCountryId = useMemo(
    () =>
      pilgrimOriginCountryId({
        userCountryId:
          subject && 'countryId' in subject ? subject.countryId : user?.countryId,
        caravanCity: draftQuery.data?.caravan?.city,
        groupCity: draftQuery.data?.group?.city,
      }),
    [subject, user?.countryId, draftQuery.data?.caravan?.city, draftQuery.data?.group?.city],
  )
  const admissionTypes: ReservationType[] = types
  const skipLicenseStep =
    type === 'CARAVAN' && Boolean(pilgrimCountryId) && !isIranCountry(pilgrimCountryId, iranId)
  const showSimBank = Boolean(pilgrimCountryId) && !isIranCountry(pilgrimCountryId, iranId)
  const partyKind: PartyKind | null = type === 'GROUP' || type === 'CARAVAN' ? type : null
  const needsPartyCity = !subject?.cityId
  const subjectReady = !isAdminCreate || Boolean(subject) || Boolean(draftParam && draftHydrated)
  const subjectNationalId =
    subject && 'nationalId' in subject ? (subject.nationalId ?? null) : null
  const existingReservationsQuery = useQuery({
    queryKey: [
      'reservations',
      'date-overlap',
      isAdminCreate ? forUserId || 'admin' : 'mine',
      subjectNationalId ?? '',
    ],
    enabled:
      (isAdminCreate ? Boolean(forUserId) : Boolean(user?.id)),
    queryFn: () =>
      fetchSubjectReservationSpans({
        forSelf: !isAdminCreate,
        subjectId: isAdminCreate ? forUserId || undefined : user?.id,
        subjectNationalId,
      }),
  })

  const settings = useQuery({
    queryKey: ['reception-settings', year],
    queryFn: async () => {
      const { data } = await api.get<ReceptionSettings>(`/reception-settings/${year}`)
      return data
    },
  })
  const imamRezaMartyrdomDate = settings.data?.imamRezaMartyrdomDate ?? null
  const prophetDemiseDate = settings.data?.prophetDemiseDate ?? null
  const caravanLimit = useCaravanNewHeadcountLimit({
    year: reservationYear,
    caravanId: type === 'CARAVAN' ? values.caravanId : '',
    excludeId: draftId || undefined,
    enabled: type === 'CARAVAN' && Boolean(values.caravanId),
  })
  const caravanMax =
    type === 'CARAVAN' && caravanLimit.data?.applies
      ? (caravanLimit.data.max ?? undefined)
      : undefined
  const datesOverlapError = useMemo(() => {
    if (!existingReservationsQuery.data) return null
    if (travelDatesError(values, t, { imamRezaMartyrdomDate, prophetDemiseDate })) return null
    return travelDatesError(values, t, {
      others: existingReservationsQuery.data,
      excludeId: draftId || undefined,
      imamRezaMartyrdomDate,
      prophetDemiseDate,
    })
  }, [
    draftId,
    existingReservationsQuery.data,
    imamRezaMartyrdomDate,
    prophetDemiseDate,
    t,
    values,
  ])

  const availableTypes = useMemo(() => {
    if (!settings.isSuccess || !settings.data) return null
    return admissionTypes.filter((item) => isReceptionTypeAvailable(settings.data, item))
  }, [admissionTypes, settings.data, settings.isSuccess])
  const skipTypeStep = Boolean(availableTypes?.length === 1)
  const profileType = type || draftQuery.data?.type || ''
  const managerUserId = !isAdminCreate
    ? isCaravanManager(user) || profileType === 'CARAVAN'
      ? (user?.id ?? '')
      : ''
    : profileType === 'CARAVAN'
      ? draftQuery.data?.caravan?.managerUserId || partyDraft.managerUserId || ''
      : isCaravanManager(forUserQuery.data)
        ? forUserId
        : ''
  const managerProfileQuery = useQuery({
    queryKey: ['users', managerUserId, 'manager-profile'],
    enabled:
      Boolean(managerUserId) &&
      !(isAdminCreate && managerUserId === forUserId && Boolean(forUserQuery.data)),
    queryFn: async () => {
      const path =
        !isAdminCreate && managerUserId === user?.id ? '/account' : `/users/${managerUserId}`
      const { data } = await api.get<ManagedUser>(path)
      return data
    },
  })
  const managerAccount =
    isAdminCreate && managerUserId === forUserId && forUserQuery.data
      ? forUserQuery.data
      : (managerProfileQuery.data ?? null)
  const managerIranian = isIranCountry(managerAccount?.countryId, iranId)
  const managerProfileIncomplete = Boolean(
    managerAccount && !managerProfileSaved && !isManagerProfileComplete(managerAccount, iranId),
  )
  const includeManagerStep = managerProfileIncomplete || step === 'manager'
  const awaitingManagerProfile =
    Boolean(managerUserId) && !managerAccount && managerProfileQuery.isLoading
  const leaderGender = partyLeaderGender(
    type,
    type === 'CARAVAN'
      ? (managerAccount ?? draftQuery.data?.caravanManager)
      : (draftQuery.data?.group?.manager ?? managerAccount),
  )
  const createOptions = (
    nextType: ReservationType | '' = type,
    skipParty = skipCaravanParty,
  ): CreateStepOptions => ({
    skipCaravanParty: skipParty,
    skipLicense: nextType === 'CARAVAN' && Boolean(pilgrimCountryId) && !isIranCountry(pilgrimCountryId, iranId),
    skipType: skipTypeStep,
    includeManager: includeManagerStep,
  })
  const steps = useMemo(
    () =>
      stepsForCreateType(type, {
        skipCaravanParty,
        skipLicense: skipLicenseStep,
        skipType: skipTypeStep,
        includeManager: includeManagerStep,
      }),
    [type, skipCaravanParty, skipLicenseStep, skipTypeStep, includeManagerStep],
  )
  const autoTypeHandledRef = useRef(false)
  const stepIndex = steps.indexOf(step)
  const maxReachedIndex = Math.max(stepIndex, steps.indexOf(maxReachedStep))
  const lastStep = stepIndex === steps.length - 1

  useEffect(() => {
    if (!draftParam) {
      if (openingExistingRef.current) return
      setDraftHydrated(true)
      return
    }
    if (draftHydrated) return
    if (!draftQuery.isSuccess || !draftQuery.data) return
    const reservation = draftQuery.data
    if (!isOwnerCreateDraft(reservation)) {
      navigate(`${createBase}/${reservation.id}`, { replace: true })
      return
    }
    const nextType = reservation.type
    if (nextType === 'CARAVAN' && !isAdminCreate && myCaravansQuery.isPending) return
    if (!countries.isSuccess) return
    if (awaitingManagerProfile) return
    const skipParty = nextType === 'CARAVAN' && Boolean(soleCaravan)
    const nextValues = withDefaultStayDates(
      valuesFromReservation(reservation),
      settings.data,
    )
    const partyCounts = countsFromParty(reservation.caravan ?? reservation.group)
    if (
      partyCounts &&
      Number(nextValues.maleCount) === 0 &&
      Number(nextValues.femaleCount) === 0
    ) {
      Object.assign(nextValues, partyCounts)
    }
    if (skipParty && soleCaravan && !nextValues.caravanId) {
      nextValues.caravanId = soleCaravan.id
      const soleCounts = countsFromParty(soleCaravan)
      if (
        soleCounts &&
        Number(nextValues.maleCount) === 0 &&
        Number(nextValues.femaleCount) === 0
      ) {
        Object.assign(nextValues, soleCounts)
      }
    }
    const nextPermit = permitFromReservation(reservation)
    setDraftId(reservation.id)
    setDraftYear(reservation.year)
    setType(nextType)
    setValues(nextValues)
    setPermitDraft(nextPermit)
    setPartyDraft(emptyPartyDraft(subject ?? user))
    const reached = inferCreateStep(
      nextType,
      nextValues,
      nextPermit,
      reservation.createWizardStep,
      createOptions(nextType, skipParty),
    )
    setStep(reached)
    setMaxReachedStep(reached)
    openingExistingRef.current = null
    setDraftHydrated(true)
  }, [
    draftParam,
    draftHydrated,
    draftQuery.isSuccess,
    draftQuery.data,
    navigate,
    user,
    createBase,
    subject,
    isAdminCreate,
    myCaravansQuery.isPending,
    soleCaravan,
    settings.data,
    countries.isSuccess,
    awaitingManagerProfile,
  ])

  useEffect(() => {
    if (!managerAccount || managerDirtyRef.current) return
    setManagerDraft({
      firstName: managerAccount.firstName ?? '',
      lastName: managerAccount.lastName ?? '',
      nationalId: managerAccount.nationalId ?? '',
      phone: managerAccount.phone ?? '',
      birthDate: managerAccount.birthDate?.slice(0, 10) ?? '',
      gender:
        managerAccount.gender === 'MALE' || managerAccount.gender === 'FEMALE'
          ? managerAccount.gender
          : '',
      provinceId: managerAccount.provinceId ?? '',
      cityId: managerAccount.cityId ?? '',
      photoId: managerAccount.photoId ?? '',
    })
  }, [managerAccount])

  useEffect(() => {
    if (!draftParam || !draftQuery.isError) return
    navigate(createBase, { replace: true })
  }, [createBase, draftParam, draftQuery.isError, navigate])

  useEffect(() => {
    if (type !== 'CARAVAN' || !skipCaravanParty || !soleCaravan) return
    if (!values.caravanId) {
      setValues((current) => {
        const counts =
          Number(current.maleCount) === 0 && Number(current.femaleCount) === 0
            ? countsFromParty(soleCaravan)
            : null
        return {
          ...current,
          caravanId: soleCaravan.id,
          groupId: '',
          ...(counts ?? {}),
        }
      })
    }
    if (step === 'party') {
      setStep('count')
      setMaxReachedStep((current) =>
        furtherCreateStep(
          'CARAVAN',
          'count',
          current === 'party' ? 'count' : current,
          createOptions('CARAVAN', true),
        ),
      )
    }
  }, [type, skipCaravanParty, soleCaravan, values.caravanId, step])

  useEffect(() => {
    const main = document.querySelector('main')
    if (main instanceof HTMLElement) {
      main.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  useEffect(() => {
    if (!subject || draftParam) return
    setPartyDraft((current) => ({
      ...current,
      provinceId: current.provinceId || subject.provinceId || '',
      cityId: current.cityId || subject.cityId || '',
      managerUserId:
        current.managerUserId ||
        (shouldPickCaravanManager(subject) ? '' : subject.id),
    }))
  }, [subject, draftParam])

  useEffect(() => {
    setValues((current) => withDefaultStayDates(current, settings.data))
  }, [settings.data])

  useEffect(() => {
    if (!type || !steps.length || steps.includes(step)) return
    if (submitting) return
    setStep(step === 'license' ? steps[steps.length - 1] : steps[0])
  }, [type, steps, step, submitting])

  const capacity = useQuery({
    queryKey: ['reception-settings', year, 'capacity'],
    queryFn: async () => {
      const { data } = await api.get<ReceptionCapacity>(`/reception-settings/${year}/capacity`)
      return data
    },
  })

  const selectedCapacity = useMemo(() => {
    if (!type || !capacity.data) return null
    return capacity.data[capacityKey(type)]
  }, [type, capacity.data])

  function selectType(next: ReservationType) {
    setType(next)
    setPartyDraft(emptyPartyDraft(subject))
    setValues((current) => {
      const patch: Partial<TravelValues> = {
        caravanId: next === 'CARAVAN' ? current.caravanId : '',
        groupId: next === 'GROUP' ? current.groupId : '',
      }
      if (next !== 'INDIVIDUAL') return { ...current, ...patch }
      const male = Number(current.maleCount) || 0
      const female = Number(current.femaleCount) || 0
      if ((male === 1 && female === 0) || (male === 0 && female === 1)) {
        return { ...current, ...patch }
      }
      return { ...current, ...patch, ...countsForIndividualGender(subject?.gender) }
    })
  }

  function selectedPartyId() {
    if (type === 'CARAVAN') return values.caravanId
    if (type === 'GROUP') return values.groupId
    return ''
  }

  function applyParty(
    item: { id: string; maleCount?: number; femaleCount?: number },
    walkingRouteId?: string,
  ) {
    const counts = countsFromParty(item)
    setValues((current) => ({
      ...current,
      caravanId: type === 'CARAVAN' ? item.id : '',
      groupId: type === 'GROUP' ? item.id : '',
      ...(counts ?? {}),
      ...(walkingRouteId ? { walkingRouteId } : {}),
    }))
  }

  function draftPayload(
    nextType: ReservationType,
    nextValues: TravelValues,
    nextPermit: CaravanPermitDraft,
    wizardStep?: CreateStep,
  ) {
    const male = Number(nextValues.maleCount) || 0
    const female = Number(nextValues.femaleCount) || 0
    return {
      type: nextType,
      year: reservationYear,
      asDraft: true as const,
      createWizardStep: wizardStep ?? step,
      originCityId: nextValues.originCityId || null,
      walkingRouteId: nextValues.walkingRouteId || null,
      stayStartDate: nextValues.stayStartDate || null,
      stayEndDate: nextValues.stayEndDate || null,
      walkingStartDate: nextValues.walkingStartDate || null,
      arrivalPeriod: nextValues.arrivalPeriod || null,
      requestsAccommodation: nextValues.requestsAccommodation,
      requestsBus: nextValues.requestsBus,
      requestsSimCard: nextValues.requestsSimCard,
      requestsBankCard: nextValues.requestsBankCard,
      specialServices: nextValues.specialServices.trim() || null,
      maleCount: male,
      femaleCount: female,
      caravanId: nextType === 'CARAVAN' ? nextValues.caravanId || null : null,
      groupId: nextType === 'GROUP' ? nextValues.groupId || null : null,
      ...(nextType === 'CARAVAN' && !skipLicenseStep
        ? {
            issuedLicenseId:
              nextPermit.source === 'ISSUED_LICENSE' ? nextPermit.issuedLicenseId || null : null,
            permitImageId:
              nextPermit.source === 'UPLOAD' ? nextPermit.permitImageId || null : null,
            permitConfirmed: nextPermit.source === 'CONFIRMED',
          }
        : {}),
    }
  }

  async function persistDraft(options?: {
    nextType?: ReservationType
    nextValues?: TravelValues
    nextPermit?: CaravanPermitDraft
    wizardStep?: CreateStep
    silent?: boolean
    skipCaravanParty?: boolean
  }): Promise<string | null> {
    const nextType = options?.nextType ?? (type || null)
    if (!nextType) return draftId || null
    const sourceValues = options?.nextValues ?? values
    const nextValues = withDefaultStayDates(sourceValues, settings.data)
    if (nextValues !== sourceValues) {
      setValues(nextValues)
    }
    const nextPermit = options?.nextPermit ?? permitDraft
    const skipParty = options?.skipCaravanParty ?? skipCaravanParty
    const stepOptions = createOptions(nextType, skipParty)
    const reached = furtherCreateStep(
      nextType,
      options?.wizardStep ?? step,
      nextType === type
        ? maxReachedStep
        : (options?.wizardStep ?? (stepOptions.skipType ? 'party' : 'type')),
      stepOptions,
    )
    if (nextType === type || options?.wizardStep) {
      setMaxReachedStep((current) =>
        nextType === type
          ? furtherCreateStep(nextType, reached, current, stepOptions)
          : reached,
      )
    }
    const payload = {
      ...draftPayload(nextType, nextValues, nextPermit, reached),
      ...(isAdminCreate && forUserId && !draftId ? { createdById: forUserId } : {}),
    }
    try {
      let saved: Reservation
      if (draftId) {
        const { createdById: _createdById, ...patch } = payload
        const { data } = await api.patch<Reservation>(`/reservations/${draftId}`, patch)
        saved = data
      } else {
        const { data } = await api.post<Reservation>('/reservations', payload)
        saved = data
        setDraftId(data.id)
        queryClient.setQueryData(['reservations', data.id, 'create-draft'], data)
        navigate(createWizardPath(data.id, createBase, forUserId || undefined), { replace: true })
        if (!isAdminCreate) void refresh()
      }
      queryClient.setQueryData(['reservations', saved.id, 'create-draft'], saved)
      void queryClient.invalidateQueries({
        queryKey: ['reservations'],
        predicate: (query) => query.queryKey[1] !== saved.id,
      })
      return saved.id
    } catch (error) {
      const existing = reservationFromConflict(error)
      if (existing) {
        showOpenReservation(existing, true)
        return null
      }
      toast.error(getApiErrorMessage(error, t('common.error')))
      return null
    }
  }

  async function loadSubjectCaravans(): Promise<MineCaravan[] | null> {
    try {
      if (!isAdminCreate) {
        return (
          myCaravansQuery.data ??
          (await queryClient.fetchQuery({
            queryKey: ['caravans', 'mine', 'lookup', caravanStatuses.ACTIVE],
            queryFn: () => fetchMyCaravans(),
          }))
        )
      }
      if (!forUserId) return []
      return await queryClient.fetchQuery({
        queryKey: ['caravans', 'mine', 'lookup', 'subject', forUserId, caravanStatuses.ACTIVE],
        queryFn: () => fetchMyCaravans(forUserId),
      })
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common.error')))
      return null
    }
  }

  async function goAfterType(next: ReservationType) {
    let subjectCaravans: MineCaravan[] | null = null
    if (next === 'CARAVAN') {
      setSubmitting(true)
      try {
        subjectCaravans = await loadSubjectCaravans()
      } finally {
        setSubmitting(false)
      }
      if (!subjectCaravans) return
      if (settings.data?.caravanCreateInReception !== true && subjectCaravans.length === 0) {
        setCaravanTypeBlocked(true)
        toast.error(t('reservations.caravanCreateUnavailable'))
        return
      }
    }
    setCaravanTypeBlocked(false)
    selectType(next)
    let nextStep: CreateStep = next === 'GROUP' || next === 'CARAVAN' ? 'party' : 'dates'
    let nextValues: TravelValues =
      next === 'INDIVIDUAL'
        ? {
            ...values,
            caravanId: '',
            groupId: '',
            ...((Number(values.maleCount) === 1 && Number(values.femaleCount) === 0) ||
            (Number(values.maleCount) === 0 && Number(values.femaleCount) === 1)
              ? {}
              : countsForIndividualGender(subject?.gender)),
          }
        : {
            ...values,
            caravanId: next === 'CARAVAN' ? values.caravanId : '',
            groupId: next === 'GROUP' ? values.groupId : '',
          }
    let skipParty = false
    if (next === 'CARAVAN' && !isAdminCreate) {
      const caravans = subjectCaravans ?? []
      if (caravans.length === 1) {
        const sole = caravans[0]
        nextValues = {
          ...nextValues,
          caravanId: sole.id,
          groupId: '',
          ...(countsFromParty(sole) ?? {}),
        }
        applyParty(sole)
        nextStep = 'count'
        skipParty = true
      }
    }
    setSubmitting(true)
    try {
      const id = await persistDraft({
        nextType: next,
        nextValues,
        nextPermit: { source: '', issuedLicenseId: '', permitImageId: '' },
        wizardStep: nextStep,
        skipCaravanParty: skipParty,
      })
      if (id) {
        setMaxReachedStep(nextStep)
        setStep(nextStep)
      }
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    if (draftId || step !== 'type' || submitting || autoTypeHandledRef.current) return
    if (!availableTypes || availableTypes.length !== 1) return
    autoTypeHandledRef.current = true
    void goAfterType(availableTypes[0])
  }, [draftId, step, submitting, availableTypes])

  async function goToCreateStep(next: CreateStep) {
    if (next === step) return
    if (type) {
      const id = await persistDraft({
        silent: true,
        wizardStep: furtherCreateStep(type, maxReachedStep, next, createOptions()),
      })
      if (!id) return
    }
    setStep(next)
  }

  async function goBack() {
    if (stepIndex <= 0) return
    setSubmitting(true)
    try {
      await goToCreateStep(steps[stepIndex - 1])
    } finally {
      setSubmitting(false)
    }
  }

  async function ensurePartySelected(
    nextValues: TravelValues = values,
  ): Promise<TravelValues | null> {
    if (!partyKind) return nextValues
    if (type === 'CARAVAN' ? nextValues.caravanId : nextValues.groupId) return nextValues
    if (type === 'CARAVAN' && settings.data?.caravanCreateInReception !== true) {
      toast.error(t('reservations.caravanRequired'))
      return null
    }
    const error = partyDraftError(partyDraft, partyKind, t, needsPartyCity)
    if (error) {
      toast.error(error)
      return null
    }
    try {
      const created = await createReservationParty(partyKind, partyDraft, year)
      const patched: TravelValues = {
        ...nextValues,
        caravanId: type === 'CARAVAN' ? created.id : '',
        groupId: type === 'GROUP' ? created.id : '',
        ...(partyDraft.walkingRouteId ? { walkingRouteId: partyDraft.walkingRouteId } : {}),
      }
      applyParty(created, partyDraft.walkingRouteId)
      if (type === 'CARAVAN') {
        setPickedCaravan({ id: created.id, name: partyDraft.name.trim() })
      }
      setPartyDraft(emptyPartyDraft(subject))
      await queryClient.invalidateQueries({
        queryKey: partyKind === 'CARAVAN' ? ['caravans', 'mine', 'lookup'] : ['groups', 'mine', 'lookup'],
      })
      if (partyKind === 'CARAVAN') {
        await queryClient.invalidateQueries({ queryKey: ['caravans', 'create-quota'] })
      }
      toast.success(t(partyKind === 'CARAVAN' ? 'caravans.created' : 'groups.created'))
      await refresh()
      return patched
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common.error')))
      return null
    }
  }

  function validateStep(): boolean {
    if (step === 'type') {
      if (!type) {
        toast.error(t('reservations.typeRequired'))
        return false
      }
      return true
    }
    if (step === 'party') {
      if (selectedPartyId()) return true
      if (!partyKind) {
        toast.error(t('reservations.groupRequired'))
        return false
      }
      const error = partyDraftError(partyDraft, partyKind, t, needsPartyCity)
      if (error) {
        toast.error(error)
        return false
      }
      return true
    }
    if (step === 'count') {
      const male = Number(values.maleCount) || 0
      const female = Number(values.femaleCount) || 0
      if (male + female <= 0) {
        toast.error(t('reservations.countInvalid'))
        return false
      }
      const leaderError = leaderCountError(type, leaderGender, male, female)
      if (leaderError) {
        toast.error(
          t('reservations.countLeaderMin', {
            role: t(leaderError.roleKey),
            people: t(leaderError.peopleKey),
          }),
        )
        return false
      }
      if (type === 'CARAVAN' && values.caravanId && caravanLimit.isPending) return false
      const max = type === 'CARAVAN' ? caravanMax : partyMaxSize(type)
      if (max && male + female > max) {
        toast.error(
          t(type === 'CARAVAN' ? 'reservations.caravanMaxExceeded' : 'reservations.groupMaxExceeded', {
            count: formatNumber(max, locale),
          }),
        )
        return false
      }
      return true
    }
    if (step === 'dates') {
      const dateError = travelDatesError(values, t, {
        imamRezaMartyrdomDate,
        prophetDemiseDate,
      })
      if (dateError) {
        toast.error(dateError)
        if (!values.walkingRouteId) focusWalkingRouteField()
        return false
      }
    }
    if (step === 'license' && !skipLicenseStep) {
      if (permitDraft.source === 'CONFIRMED') return true
      if (permitDraft.source === 'ISSUED_LICENSE' && !permitDraft.issuedLicenseId) {
        toast.error(t('reservations.permitIssuedRequired'))
        return false
      }
      if (permitDraft.source === 'UPLOAD' && !permitDraft.permitImageId) {
        toast.error(t('reservations.permitImageRequired'))
        return false
      }
      if (!permitDraft.source) {
        toast.error(t('reservations.permitRequired'))
        return false
      }
    }
    if (step === 'manager') {
      if (managerPhotoUploading) {
        toast.error(t('reservations.managerPhotoUploading'))
        return false
      }
      const profileError = managerProfileError(managerDraft, t, managerIranian)
      if (profileError) {
        toast.error(profileError)
        return false
      }
    }
    return true
  }

  async function assertTravelDatesReady() {
    try {
      const others =
        existingReservationsQuery.data ??
        (await existingReservationsQuery.refetch()).data ??
        []
      const dateError = travelDatesError(values, t, {
        others,
        excludeId: draftId || undefined,
        imamRezaMartyrdomDate,
        prophetDemiseDate,
      })
      if (dateError) {
        toast.error(dateError)
        if (!values.walkingRouteId) focusWalkingRouteField()
        return false
      }
      if (values.walkingRouteId && pilgrimCountryId) {
        let route =
          queryClient.getQueryData<WalkingRoute>([
            'walking-route',
            values.walkingRouteId,
          ]) ?? null
        if (!route) {
          route = await queryClient.fetchQuery({
            queryKey: ['walking-route', values.walkingRouteId],
            queryFn: async () => {
              const { data } = await api.get<WalkingRoute>(
                `/walking-routes/${values.walkingRouteId}`,
              )
              return data
            },
          })
        }
        const routeError = walkingRouteOriginError(
          route,
          pilgrimCountryId,
          t,
          nameOf,
        )
        if (routeError) {
          toast.error(routeError)
          focusWalkingRouteField()
          return false
        }
      }
      return true
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common.error')))
      return false
    }
  }

  async function advanceAfterSave(nextValues = values, nextPermit = permitDraft) {
    if (!type) return false
    const nextStep = lastStep ? step : steps[stepIndex + 1]
    const id = await persistDraft({
      nextType: type,
      nextValues,
      nextPermit,
      wizardStep: nextStep,
      silent: Boolean(draftId),
    })
    if (!id) return false
    if (!lastStep) setStep(nextStep)
    return true
  }

  async function saveManagerProfile() {
    if (!managerAccount) {
      toast.error(t('common.error'))
      return false
    }
    const gender = managerDraft.gender === 'MALE' || managerDraft.gender === 'FEMALE'
      ? managerDraft.gender
      : null
    if (!gender) return false
    try {
      const path =
        !isAdminCreate && managerAccount.id === user?.id
          ? '/account'
          : `/users/${managerAccount.id}`
      await api.patch(path, {
        firstName: managerDraft.firstName.trim(),
        lastName: managerDraft.lastName.trim(),
        nationalId: managerDraft.nationalId.trim(),
        phone: managerDraft.phone.trim(),
        birthDate: managerDraft.birthDate,
        gender,
        provinceId: managerDraft.provinceId,
        cityId: managerDraft.cityId,
        photoId: managerDraft.photoId,
        ...(managerAccount.countryId || iranId
          ? { countryId: managerAccount.countryId || iranId }
          : {}),
      })
      if (!isAdminCreate) await refresh()
      await queryClient.invalidateQueries({
        queryKey: ['users', managerAccount.id, 'manager-profile'],
      })
      if (isAdminCreate) {
        await queryClient.invalidateQueries({
          queryKey: ['users', forUserId, 'create-on-behalf'],
        })
      }
      setManagerProfileSaved(true)
      return true
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common.error')))
      return false
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!validateStep()) return
    if (step === 'dates' || lastStep) {
      if (!(await assertTravelDatesReady())) {
        if (lastStep && step !== 'dates') setStep('dates')
        return
      }
    }
    if (step === 'party') {
      setSubmitting(true)
      try {
        const patched = await ensurePartySelected()
        if (!patched || !type) return
        const nextStep = steps[stepIndex + 1]
        const id = await persistDraft({
          nextType: type,
          nextValues: patched,
          wizardStep: nextStep,
          silent: Boolean(draftId),
        })
        if (id) setStep(nextStep)
      } finally {
        setSubmitting(false)
      }
      return
    }
    if (!lastStep) {
      setSubmitting(true)
      try {
        await advanceAfterSave()
      } finally {
        setSubmitting(false)
      }
      return
    }
    if (!type) return
    if (type === 'GROUP' && !values.groupId) {
      toast.error(t('reservations.groupRequired'))
      setStep('party')
      return
    }
    if (type === 'CARAVAN' && !values.caravanId) {
      toast.error(t('reservations.caravanRequired'))
      setStep('party')
      return
    }
    if (type === 'CARAVAN' && !skipLicenseStep && permitDraft.source !== 'CONFIRMED') {
      if (permitDraft.source === 'ISSUED_LICENSE' && !permitDraft.issuedLicenseId) {
        toast.error(t('reservations.permitIssuedRequired'))
        setStep('license')
        return
      }
      if (permitDraft.source === 'UPLOAD' && !permitDraft.permitImageId) {
        toast.error(t('reservations.permitImageRequired'))
        setStep('license')
        return
      }
      if (!permitDraft.source) {
        toast.error(t('reservations.permitRequired'))
        setStep('license')
        return
      }
    }
    if (awaitingManagerProfile) return
    if (includeManagerStep && step !== 'manager') {
      setStep('manager')
      setMaxReachedStep((current) =>
        furtherCreateStep(type, 'manager', current, createOptions()),
      )
      return
    }
    setSubmitting(true)
    try {
      let nextValues = values
      if (step === 'manager') {
        const saved = await saveManagerProfile()
        if (!saved) return
        if (
          type === 'INDIVIDUAL' &&
          (managerDraft.gender === 'MALE' || managerDraft.gender === 'FEMALE')
        ) {
          nextValues = { ...values, ...countsForIndividualGender(managerDraft.gender) }
          setValues(nextValues)
        }
      }
      pendingTravelValuesRef.current = nextValues
      const id = await persistDraft({ silent: true, wizardStep: step, nextValues })
      if (!id) return
      const rules = type ? (settings.data?.[settingsRulesKey(type)] ?? '') : ''
      if (splitMultilineItems(rules).length === 0) {
        await finalizeReservation()
        return
      }
      setRulesModalOpen(true)
    } finally {
      setSubmitting(false)
    }
  }

  async function finalizeReservation() {
    if (!type) return
    if (!(await assertTravelDatesReady())) {
      setRulesModalOpen(false)
      setStep('dates')
      return
    }
    setSubmitting(true)
    try {
      const id = await persistDraft({
        silent: true,
        wizardStep: step,
        nextValues: pendingTravelValuesRef.current ?? undefined,
      })
      if (!id) return
      const { data } = await api.post<Reservation>(`/reservations/${id}/submit`)
      setRulesModalOpen(false)
      toast.success(
        data.status === 'PENDING_MANAGEMENT_REVIEW'
          ? t('reservations.submitted')
          : t('reservations.created'),
      )
      await queryClient.invalidateQueries({ queryKey: ['reservations'] })
      navigate(`${createBase}/${data.id}`)
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common.error')))
    } finally {
      setSubmitting(false)
    }
  }

  const patchValues = (patch: Partial<TravelValues>) =>
    setValues((current) => ({ ...current, ...patch }))
  const currentStepLabel = createStepTitle(step, type, t)
  const savedStepLabel = (() => {
    const saved = savedThroughCreateStep(step, maxReachedStep, steps)
    return saved ? createStepTitle(saved, type, t) : ''
  })()

  async function selectPartyAndAdvance(item: {
    id: string
    name?: string
    maleCount?: number
    femaleCount?: number
  }) {
    if (!type || (type !== 'CARAVAN' && type !== 'GROUP')) return
    if (type === 'CARAVAN' && item.name?.trim()) {
      setPickedCaravan({ id: item.id, name: item.name.trim() })
    }
    const counts = countsFromParty(item)
    const nextValues: TravelValues = {
      ...values,
      caravanId: type === 'CARAVAN' ? item.id : '',
      groupId: type === 'GROUP' ? item.id : '',
      ...(counts ?? {}),
    }
    applyParty(item)
    setPartyDraft(emptyPartyDraft(subject))
    setSubmitting(true)
    try {
      const id = await persistDraft({
        nextType: type,
        nextValues,
        wizardStep: 'count',
        silent: Boolean(draftId),
      })
      if (id) setStep('count')
    } finally {
      setSubmitting(false)
    }
  }

  if (openCheckPending || (!draftParam && openReservation) || (draftParam && draftQuery.isError)) {
    return (
      <div className={userFormShellClassName}>
        <PageHeader
          icon={Ticket}
          title={t('reservations.createPageTitle', { year: yearLabel })}
        />
        <LoadingState />
      </div>
    )
  }

  if (draftParam && !draftHydrated) {
    return (
      <div className={userFormShellClassName}>
        <PageHeader
          icon={Ticket}
          title={t('reservations.createPageTitle', { year: yearLabel })} />
        <LoadingState />
        <p className="mt-3 text-center text-sm text-ink-500">{t('reservations.draftLoading')}</p>
      </div>
    )
  }

  if (isAdminCreate && forUserId && forUserQuery.isLoading) {
    return (
      <div className={userFormShellClassName}>
        <PageHeader
          icon={Ticket}
          title={t('reservations.createPageTitle', { year: yearLabel })} />
        <LoadingState />
      </div>
    )
  }

  if (isAdminCreate && forUserId && forUserQuery.isError) {
    return (
      <div className={userFormShellClassName}>
        <PageHeader
          icon={Ticket}
          title={t('reservations.createPageTitle', { year: yearLabel })} />
        <p className="text-sm text-red-700">{t('reservations.pickApplicantNotFound')}</p>
      </div>
    )
  }

  if (!subjectReady) {
    return null
  }

  return (
    <div className={userFormShellClassName}>
      <PageHeader
        icon={Ticket}
        stackAction
        title={t('reservations.createPageTitle', { year: yearLabel })}
        subtitle={
          subject && isAdminCreate ? (
            <span className="flex flex-wrap items-center gap-2">
              <FormMetaChip
                icon={User}
                label={t('reservations.createOnBehalfOf', { name: subject.fullName })}
              />
              {'nationalId' in subject && subject.nationalId ? (
                <FormMetaChip icon={IdCard} copyValue={subject.nationalId} />
              ) : null}
            </span>
          ) : draftId ? (
            <span className="flex flex-wrap items-center gap-2">
              <span>{t('reservations.draftPreRegister')}</span>
              <ReservationCodeBadge code={draftQuery.data?.code} size="md" />
            </span>
          ) : undefined
        }
        action={
          draftId ? (
            <Button
              type="button"
              variant="ghost"
              className="w-full text-red-600 hover:bg-red-50 hover:text-red-700 md:w-auto"
              onClick={() =>
                deleteDraft(draftId, () => navigate(createBase, { replace: true }))
              }
            >
              <Trash2 className="size-4" aria-hidden />
              {t('reservations.deleteDraft')}
            </Button>
          ) : undefined
        }
      />

      <CreateStepBar
        current={step}
        maxReached={maxReachedStep}
        steps={steps}
        type={type}
        caravanName={
          type === 'CARAVAN'
            ? [pickedCaravan, draftQuery.data?.caravan, soleCaravan].find(
                (item) => item?.id === values.caravanId && item.name?.trim(),
              )?.name ?? ''
            : ''
        }
        onSelect={(next) => {
          const target = steps.indexOf(next)
          if (target < 0 || target > maxReachedIndex || next === step || submitting) return
          void (async () => {
            setSubmitting(true)
            try {
              await goToCreateStep(next)
            } finally {
              setSubmitting(false)
            }
          })()
        }}
      />

      <AppForm
        key={step}
        autoFocusFirst={step !== 'type' && step !== 'services'}
        data-enter-immediate={step === 'dates' || step === 'services' ? '' : undefined}
        onSubmit={submit}
        className={`animate-page-fade-in ${
          step === 'type' || step === 'party' ? 'space-y-4' : `space-y-4 p-6 ${cardClassName}`
        }`}
      >
        {step === 'type' ? (
          <>
            {availableTypes === null ? (
              <LoadingState />
            ) : availableTypes.length === 0 ? (
              <CreateUnavailableNotice />
            ) : availableTypes.length === 1 && (!type || submitting) ? (
              caravanTypeBlocked ? (
                <CreateUnavailableNotice message={t('reservations.caravanCreateUnavailable')} />
              ) : (
                <LoadingState />
              )
            ) : (
              <div
                className={`grid grid-cols-1 items-stretch gap-4 ${
                  availableTypes.length >= 3
                    ? 'md:grid-cols-3'
                    : availableTypes.length === 2
                      ? 'md:grid-cols-2'
                      : ''
                }`}
              >
                {availableTypes.map((item) => {
                  const Icon = typeIcons[item]
                  const selected = type === item
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={submitting}
                      data-enter-ignore=""
                      onClick={() => void goAfterType(item)}
                      className={`flex h-full w-full min-w-0 flex-col rounded-[22px] border p-5 text-start transition-[box-shadow,transform,border-color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 sm:p-6 ${
                        selected
                          ? 'border-teal-500 bg-teal-50 shadow-[0_16px_36px_rgba(46,189,182,0.24),0_0_0_4px_rgba(255,255,255,0.95),0_0_0_7px_rgba(46,189,182,0.32)]'
                          : 'border-line bg-white shadow-[0_10px_30px_rgba(20,40,40,0.05)]'
                      } ${submitting ? 'cursor-not-allowed' : `cursor-pointer ${typeCardHoverClass}`}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${
                            selected ? 'bg-teal-500 text-white' : 'bg-teal-50 text-teal-600'
                          }`}
                        >
                          <Icon className="size-6" aria-hidden />
                        </span>
                        <p className="text-lg font-semibold text-ink-900">{t(`reservations.types.${item}`)}</p>
                      </div>
                      <ReceptionTypeIntro
                        type={item}
                        settings={settings.data}
                        className="mt-4"
                      />
                    </button>
                  )
                })}
              </div>
            )}
            <RequiredHidden value={type} />
          </>
        ) : null}

        {step === 'party' && partyKind ? (
          <ReservationPartyFields
            type={partyKind}
            selectedId={selectedPartyId()}
            draft={partyDraft}
            subjectUser={subject}
            knownSelected={
              draftQuery.data?.caravan && partyKind === 'CARAVAN'
                ? {
                    id: draftQuery.data.caravan.id,
                    name: draftQuery.data.caravan.name,
                    city: draftQuery.data.caravan.city,
                  }
                : draftQuery.data?.group && partyKind === 'GROUP'
                  ? {
                      id: draftQuery.data.group.id,
                      name: draftQuery.data.group.name,
                      maleCount: draftQuery.data.group.maleCount ?? 0,
                      femaleCount: draftQuery.data.group.femaleCount ?? 0,
                      totalCount: draftQuery.data.group.totalCount ?? 0,
                      city: draftQuery.data.group.city,
                    }
                  : null
            }
            onDraftChange={(patch) => {
              setPartyDraft((current) => ({ ...current, ...patch }))
              if (selectedPartyId()) {
                setValues((current) => ({ ...current, caravanId: '', groupId: '' }))
              }
            }}
            onSelect={(item) => {
              void selectPartyAndAdvance(item)
            }}
            onAdvance={undefined}
            year={year}
            allowCreateNew={type !== 'CARAVAN' || settings.data?.caravanCreateInReception === true}
          />
        ) : null}

        {step === 'count' && type ? (
          <>
            {selectedCapacity && type !== 'CARAVAN' ? (
              <RemainingCapacityCard type={type} slice={selectedCapacity} locale={locale} />
            ) : null}
            <ReservationCountFields
              values={values}
              onChange={patchValues}
              type={type}
              caravanMax={caravanMax}
              leaderGender={leaderGender}
            />
          </>
        ) : null}

        {step === 'dates' ? (
          <ReservationTravelInfoFields
            values={values}
            onChange={patchValues}
            showOccasionHint={false}
            error={datesOverlapError}
            imamRezaMartyrdomDate={imamRezaMartyrdomDate}
            prophetDemiseDate={prophetDemiseDate}
            countryId={pilgrimCountryId}
          />
        ) : null}

        {step === 'services' ? (
          <ReservationApplicantFields
            values={values}
            onChange={patchValues}
            reservationType={type}
            showSimBankRequests={showSimBank}
            simCardRequestCount={draftQuery.data?.simCardRequestCount ?? 0}
            bankCardRequestCount={draftQuery.data?.bankCardRequestCount ?? 0}
          />
        ) : null}

        {step === 'license' && !skipLicenseStep ? (
          <ReservationCaravanLicenseStep
            caravanId={values.caravanId}
            year={reservationYear}
            value={permitDraft}
            allowConfirmed={isAdminCreate}
            onChange={(patch) => setPermitDraft((current) => ({ ...current, ...patch }))}
          />
        ) : null}

        {step === 'manager' ? (
          <ReservationManagerProfileStep
            draft={managerDraft}
            iranian={managerIranian}
            countryId={managerAccount?.countryId || iranId}
            onUploading={setManagerPhotoUploading}
            onChange={(patch) => {
              managerDirtyRef.current = true
              setManagerDraft((current) => ({ ...current, ...patch }))
            }}
          />
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-6">
          <Button
            type="submit"
            autoFocus={step === 'services'}
            disabled={submitting || (step === 'type' && !type) || (lastStep && awaitingManagerProfile)}
          >
            {lastStep
              ? t(
                  step === 'services' || step === 'manager'
                    ? 'reservations.createFileSubmit'
                    : 'reservations.finalSubmit',
                )
              : t('reservations.nextStep')}
            {lastStep ? <Check className="size-4" aria-hidden /> : <ChevronLeft className="size-4" aria-hidden />}
          </Button>
          {stepIndex > 0 && step !== 'count' ? (
            <Button type="button" onClick={goBack} disabled={submitting}>
              <ChevronRight className="size-4" aria-hidden />
              {t('reservations.prevStep')}
            </Button>
          ) : null}
        </div>
        {step === 'dates' ? <OccasionStayHint /> : null}
        {draftId && !isAdminCreate ? (
          <p className="flex items-start gap-1.5 text-xs leading-6 text-teal-700">
            <FileCheck2 className="mt-1 size-3.5 shrink-0" aria-hidden />
            <span>
              <Trans
                i18nKey={
                  draftQuery.data?.code
                    ? savedStepLabel
                      ? 'reservations.draftSavedHintWithCode'
                      : 'reservations.draftSavedHintWithCodeHere'
                    : savedStepLabel
                      ? 'reservations.draftSavedHint'
                      : 'reservations.draftSavedHintHere'
                }
                values={{
                  code: localizeDigits(draftQuery.data?.code ?? '', locale),
                  step: currentStepLabel,
                  saved: savedStepLabel,
                }}
                components={{
                  code: <bdi dir="ltr" className="font-bold text-teal-800" />,
                  step: <strong className="font-bold text-teal-800" />,
                  saved: <strong className="font-bold text-teal-800" />,
                }}
              />
            </span>
          </p>
        ) : null}
      </AppForm>
      {rulesModalOpen && type ? (
        <ReceptionRulesModal
          type={type}
          settings={settings.data}
          submitting={submitting}
          onClose={() => {
            if (!submitting) setRulesModalOpen(false)
          }}
          onConfirm={() => {
            void finalizeReservation()
          }}
        />
      ) : null}
    </div>
  )
}

function CreateStepBar({
  current,
  maxReached,
  steps,
  type,
  caravanName,
  onSelect,
}: {
  current: CreateStep
  maxReached: CreateStep
  steps: CreateStep[]
  type: ReservationType | ''
  caravanName?: string
  onSelect: (step: CreateStep) => void
}) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const currentIndex = steps.indexOf(current)
  const reachedIndex = steps.indexOf(maxReached)
  const liveIndex = reachedIndex >= 0 ? Math.max(currentIndex, reachedIndex) : currentIndex
  const total = steps.length
  return (
    <div className={`${cardClassName} mb-4 p-4`}>
      <div className="mb-3 flex items-center justify-start">
        <span className="inline-flex items-center gap-2 rounded-2xl bg-teal-50 px-3 py-1.5 text-sm font-semibold text-teal-800">
          <MapPin className="size-4 shrink-0" aria-hidden />
          {caravanName
            ? t('reservations.steps.travelWithCaravan', { name: caravanName })
            : t('reservations.steps.travel')}
        </span>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <StepProgressChart
          currentIndex={currentIndex}
          total={total}
          locale={locale}
          label={t('reservations.stepOf', {
            current: formatNumber(currentIndex + 1, locale),
            total: formatNumber(total, locale),
          })}
        />
        <div
          className={`grid min-w-0 w-full flex-1 gap-2 sm:order-first ${
            total >= 7
              ? 'grid-cols-3 sm:grid-cols-7'
              : total >= 6
                ? 'grid-cols-3 sm:grid-cols-6'
                : total === 5
                  ? 'grid-cols-5'
                  : total === 3
                    ? 'grid-cols-3'
                    : 'grid-cols-4'
          }`}
        >
          {steps.map((item, index) => {
            const Icon =
              item === 'party' ? (type === 'CARAVAN' ? Footprints : Users) : createStepIcons[item]
            const state = index === liveIndex ? 'current' : index < liveIndex ? 'done' : 'pending'
            const selected = index === currentIndex && state !== 'current'
            const styles = {
              done: 'border-teal-200 bg-teal-50 text-teal-800',
              current: 'wizard-step-blink border-teal-500 bg-teal-500 text-white',
              pending: 'border-line bg-cream-50 text-ink-400',
            }
            const clickable = index <= liveIndex
            const className = `flex h-full w-full flex-col items-center gap-1 rounded-2xl border px-1.5 py-3 text-center transition-[box-shadow,border-color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${styles[state]} ${
              selected ? 'ring-2 ring-teal-300' : ''
            } ${clickable ? 'cursor-pointer' : 'cursor-not-allowed'}`
            const numberClass =
              state === 'current' ? 'text-white' : state === 'done' ? 'text-teal-800' : 'text-ink-400'
            const label =
              item === 'party'
                ? t(type === 'CARAVAN' ? 'reservations.createSteps.caravan' : 'reservations.createSteps.group')
                : t(`reservations.createSteps.${item}`)
            const content = (
              <>
                <span
                  className={`flex size-9 items-center justify-center rounded-xl ${
                    state === 'current'
                      ? 'bg-white/20 text-white'
                      : state === 'done'
                        ? 'bg-teal-500 text-white'
                        : 'bg-white text-ink-300'
                  }`}
                >
                  {state === 'done' ? <Check className="size-4" aria-hidden /> : <Icon className="size-4" aria-hidden />}
                </span>
                <span className="text-[11px] font-medium leading-5 sm:text-xs">
                  {label}
                </span>
                <span className={`text-base font-semibold ${numberClass}`}>
                  {formatNumber(index + 1, locale)}
                </span>
              </>
            )
            return clickable ? (
              <button
                key={item}
                type="button"
                className={className}
                aria-current={state === 'current' ? 'step' : undefined}
                onClick={() => onSelect(item)}
              >
                {content}
              </button>
            ) : (
              <span key={item} className={className} aria-disabled="true">
                {content}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function RequiredHidden({ value }: { value: string }) {
  return (
    <input
      tabIndex={-1}
      required
      value={value}
      onChange={() => undefined}
      aria-hidden
      className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0"
    />
  )
}

function CreateUnavailableNotice({
  className,
  message,
}: {
  className?: string
  message?: string
}) {
  const { t } = useTranslation()
  return (
    <aside
      className={`flex items-start gap-3 rounded-[22px] border-2 border-gold-100 bg-gradient-to-b from-gold-50 via-gold-50/80 to-white p-4 shadow-[0_12px_28px_rgba(232,184,58,0.16)] ${className ?? ''}`}
      role="status"
    >
      <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-gold-100 bg-white text-gold-600 shadow-sm">
        <Ban className="size-5" aria-hidden />
      </div>
      <p className="pt-2 text-sm font-medium leading-7 text-ink-900">
        {message ?? t('reservations.createUnavailable')}
      </p>
    </aside>
  )
}

function RemainingCapacityCard({
  type,
  slice,
  locale,
}: {
  type: ReservationType
  slice: ReceptionCapacitySlice
  locale: string
}) {
  const { t } = useTranslation()
  const n = (value: number) => formatNumber(value, locale)
  const genders = [
    {
      key: 'male',
      icon: Mars,
      label: t('reservations.male'),
      remain: slice.maleRemaining,
      capacity: slice.maleCapacity,
      used: slice.maleUsed,
      wrap: 'bg-teal-50 text-teal-800',
      iconWrap: 'bg-teal-500 text-white',
      bar: 'bg-teal-500',
    },
    {
      key: 'female',
      icon: Venus,
      label: t('reservations.female'),
      remain: slice.femaleRemaining,
      capacity: slice.femaleCapacity,
      used: slice.femaleUsed,
      wrap: 'bg-mint-50 text-mint-600',
      iconWrap: 'bg-mint-500 text-white',
      bar: 'bg-mint-500',
    },
  ] as const

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-100 bg-gradient-to-e from-mint-50 via-white to-teal-50 px-3 py-2 shadow-[0_6px_16px_rgba(20,40,40,0.04)]">
      <div className="mb-1.5 flex items-center gap-2">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-teal-500 text-white">
          <Gauge className="size-3.5" aria-hidden />
        </span>
        <p className="min-w-0 text-xs font-medium text-ink-900">
          {t('reservations.capacityTitle', { type: t(`reservations.types.${type}`) })}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {genders.map((item) => {
          const ratio = item.capacity > 0 ? item.used / item.capacity : 0
          const warning = ratio >= CAPACITY_WARNING_RATIO
          const percent = item.capacity > 0 ? Math.min(100, Math.round((item.remain / item.capacity) * 100)) : 0
          return (
            <div
              key={item.key}
              className={`rounded-xl px-2 py-1.5 ${item.wrap} ${warning ? 'ring-1 ring-amber-300' : ''}`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-md ${item.iconWrap}`}
                >
                  <item.icon className="size-3" aria-hidden />
                </span>
                <span className="text-[11px] font-medium">{item.label}</span>
                <span className="ms-auto text-sm font-semibold text-ink-900">{n(item.remain)}</span>
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/80">
                <div
                  className={`h-full rounded-full ${warning ? 'bg-amber-500' : item.bar}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              {warning ? (
                <p className="mt-0.5 text-[10px] font-medium text-amber-800">
                  {t('reservations.capacityLow')}
                </p>
              ) : null}
            </div>
          )
        })}
      </div>
    </section>
  )
}

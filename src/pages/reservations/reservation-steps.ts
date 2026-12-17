import {
  reservationStatuses,
  type PlacementStatus,
  type ReservationMemberInsurancePaidMethod,
  type ReservationMemberInsuranceStatus,
  type ReservationPerson,
  type ReservationStatus,
  type ReservationType,
  type UserGender,
} from '../../types/app'

export const inProgressFilter = 'IN_PROGRESS'
export const inProgressStatuses: ReservationStatus[] = [
  reservationStatuses.DRAFT,
  reservationStatuses.COMPANIONS,
  reservationStatuses.CARAVAN_CONTACTS,
  reservationStatuses.INSURANCE,
]

type ReservationStepDates = {
  createdAt: string
  basicInfoCompletedAt: string | null
  managementReviewedAt: string | null
  companionsCompletedAt: string | null
  caravanContactsCompletedAt: string | null
  insuranceCompletedAt: string | null
  completedAt: string | null
  placementCompletedAt?: string | null
  createdBy?: ReservationPerson
  basicInfoCompletedBy?: ReservationPerson | null
  managementReviewedBy?: ReservationPerson | null
  companionsCompletedBy?: ReservationPerson | null
  caravanContactsCompletedBy?: ReservationPerson | null
  insuranceCompletedBy?: ReservationPerson | null
  completedBy?: ReservationPerson | null
  placementCompletedBy?: ReservationPerson | null
}

export const GROUP_MAX_SIZE = 20

/** Headcount cap for group files. Caravan files use reception settings. */
export function partyMaxSize(type: ReservationType | '' | null | undefined) {
  if (type === 'GROUP') return GROUP_MAX_SIZE
  return undefined
}

export function partyLeaderGender(
  type: ReservationType | '' | null | undefined,
  person?: { gender?: UserGender | null } | null,
): UserGender | null {
  if (type !== 'CARAVAN' && type !== 'GROUP') return null
  if (person?.gender === 'MALE' || person?.gender === 'FEMALE') return person.gender
  return null
}

export function leaderCountMins(
  type: ReservationType | '' | null | undefined,
  gender?: UserGender | null,
) {
  if ((type !== 'CARAVAN' && type !== 'GROUP') || (gender !== 'MALE' && gender !== 'FEMALE')) {
    return { maleMin: 0, femaleMin: 0 }
  }
  return {
    maleMin: gender === 'MALE' ? 1 : 0,
    femaleMin: gender === 'FEMALE' ? 1 : 0,
  }
}

export function leaderCountError(
  type: ReservationType | '' | null | undefined,
  gender: UserGender | null | undefined,
  male: number,
  female: number,
) {
  const { maleMin, femaleMin } = leaderCountMins(type, gender)
  if (male >= maleMin && female >= femaleMin) return null
  return {
    roleKey: type === 'CARAVAN' ? 'reservations.caravanManager' : 'reservations.memberLeaderGroup',
    peopleKey: male < maleMin ? 'reservations.male' : 'reservations.female',
  }
}

export function requestedHeadcount(row: {
  requestedMaleCount?: number
  requestedFemaleCount?: number
  maleCount: number
  femaleCount: number
}) {
  return {
    male: row.requestedMaleCount ?? row.maleCount,
    female: row.requestedFemaleCount ?? row.femaleCount,
  }
}

/** Lists show requested size while the file is waiting for management. */
export function listHeadcount(row: {
  status: ReservationStatus
  requestedMaleCount?: number
  requestedFemaleCount?: number
  maleCount: number
  femaleCount: number
  totalCount: number
}) {
  if (row.status === reservationStatuses.PENDING_MANAGEMENT_REVIEW) {
    const { male, female } = requestedHeadcount(row)
    return { male, female, total: male + female }
  }
  return { male: row.maleCount, female: row.femaleCount, total: row.totalCount }
}

/** Travel form / gender before management has set approved counts. */
export function workingHeadcount(row: {
  managementReviewedAt?: string | null
  requestedMaleCount?: number
  requestedFemaleCount?: number
  maleCount: number
  femaleCount: number
}) {
  if (row.managementReviewedAt) {
    return { male: row.maleCount, female: row.femaleCount }
  }
  return requestedHeadcount(row)
}

export const reservationStepCodes = [
  'travel',
  'review',
  'companions',
  'contacts',
  'insurance',
  'complete',
  'placement',
] as const

export type ReservationStepCode = (typeof reservationStepCodes)[number]

/** i18n key for wizard / timeline step titles (caravan companions → زائرین). */
export function stepLabelKey(
  step: ReservationStepCode,
  type?: ReservationType | null,
) {
  if (step === 'companions' && type === 'CARAVAN') {
    return 'reservations.steps.companionsCaravan'
  }
  return `reservations.steps.${step}`
}

export const contactRoles = [
  'DEPUTY',
  'CLERIC',
  'CULTURAL',
  'SECURITY',
  'RECEPTION',
] as const

export type ReservationStepSource = {
  requestsAccommodation?: boolean
  placementStatus?: PlacementStatus | null
  internationalWorkflow?: boolean
  features?: {
    companions: boolean
    insurance: boolean
    mashhadPlacement: boolean
    routePlacement: boolean
    caravanContacts: boolean
  }
}

export function showMashhadPlacement(source?: ReservationStepSource | null) {
  if (!source) return false
  if (source.features) {
    return Boolean(source.features.mashhadPlacement && source.requestsAccommodation)
  }
  return Boolean(source.requestsAccommodation && !source.internationalWorkflow)
}

export function showRoutePlacement(source?: ReservationStepSource | null) {
  return Boolean(source?.features?.routePlacement)
}

/** تقاضای سیم‌کارت و کارت بانکی فقط برای زائر غیرایرانی. */
export function showSimBankRequests(source?: {
  internationalWorkflow?: boolean
  iraqiWorkflow?: boolean
} | null) {
  return Boolean(source?.internationalWorkflow || source?.iraqiWorkflow)
}

export function stepsForType(
  type: ReservationType,
  source?: ReservationStepSource | boolean,
): ReservationStepCode[] {
  const requestsAccommodation =
    typeof source === 'boolean' ? source : Boolean(source?.requestsAccommodation)
  const international =
    typeof source === 'object' && Boolean(source?.internationalWorkflow)
  const features = typeof source === 'object' ? source?.features : undefined
  const companionsOn = features?.companions ?? !international
  const contactsOn = features?.caravanContacts ?? !international
  const insuranceOn = features?.insurance ?? !international
  const mashhadOn =
    (features?.mashhadPlacement ?? (!international && requestsAccommodation)) &&
    requestsAccommodation
  const routeOn = Boolean(features?.routePlacement)
  const base: ReservationStepCode[] = international && !features
    ? ['travel', 'complete']
    : type === 'INDIVIDUAL'
      ? ['travel', 'review', 'insurance', 'complete']
      : type === 'GROUP'
        ? ['travel', 'review', 'companions', 'insurance', 'complete']
        : ['travel', 'review', 'companions', 'contacts', 'insurance', 'complete']
  const steps = base.filter((step) => {
    if (step === 'companions') return companionsOn
    if (step === 'contacts') return contactsOn
    if (step === 'insurance') return insuranceOn
    return true
  })
  if (mashhadOn || routeOn) return [...steps, 'placement']
  return steps
}

export function currentStepFromStatus(
  status: ReservationStatus,
  type: ReservationType,
  source?: ReservationStepSource,
): ReservationStepCode {
  if (status === 'DRAFT') return 'travel'
  if (status === 'PENDING_MANAGEMENT_REVIEW') return 'review'
  if (status === 'COMPANIONS') return 'companions'
  if (status === 'CARAVAN_CONTACTS') return 'contacts'
  if (status === 'INSURANCE') return 'insurance'
  if (status === 'COMPLETED') {
    const mashhadOn =
      (source?.features?.mashhadPlacement ??
        Boolean(source?.requestsAccommodation && !source?.internationalWorkflow)) &&
      Boolean(source?.requestsAccommodation)
    const routeOn = Boolean(source?.features?.routePlacement)
    if (mashhadOn || routeOn) return 'placement'
    return 'complete'
  }
  return stepsForType(type, source)[0]
}

export function isStepDone(
  step: ReservationStepCode,
  status: ReservationStatus,
  type: ReservationType,
  source?: ReservationStepSource,
) {
  const steps = stepsForType(type, source)
  const current = currentStepFromStatus(status, type, source)
  if (status === 'REJECTED' || status === 'CANCELLED') {
    return false
  }
  if (status === 'COMPLETED') {
    if (step === 'placement') return source?.placementStatus === 'PLACED'
    return true
  }
  return steps.indexOf(step) < steps.indexOf(current)
}

/** Owner can still edit these steps after completing them, until the file is finished. */
/** Steps the owner can walk back and forth after management review. */
export function ownerFlowSteps(
  type: ReservationType,
  source?: ReservationStepSource,
): ReservationStepCode[] {
  return stepsForType(type, source).filter(
    (step) => step === 'companions' || step === 'contacts' || step === 'insurance',
  )
}

export function neighborFlowStep(
  type: ReservationType,
  step: ReservationStepCode,
  direction: -1 | 1,
  source?: ReservationStepSource,
): ReservationStepCode | null {
  const flow = ownerFlowSteps(type, source)
  const index = flow.indexOf(step)
  if (index < 0) return null
  return flow[index + direction] ?? null
}

export function ownerCanEditStep(
  step: ReservationStepCode,
  status: ReservationStatus,
  type: ReservationType,
) {
  if (step === 'companions') {
    if (type === 'GROUP') return status === 'COMPANIONS' || status === 'INSURANCE'
    if (type === 'CARAVAN') {
      return (
        status === 'COMPANIONS' ||
        status === 'CARAVAN_CONTACTS' ||
        status === 'INSURANCE'
      )
    }
    return false
  }
  if (step === 'contacts') {
    return type === 'CARAVAN' && (status === 'CARAVAN_CONTACTS' || status === 'INSURANCE')
  }
  return false
}

export function stepCompletedAt(step: ReservationStepCode, reservation: ReservationStepDates) {
  if (step === 'travel') return reservation.basicInfoCompletedAt
  if (step === 'review') return reservation.managementReviewedAt
  if (step === 'companions') return reservation.companionsCompletedAt
  if (step === 'contacts') return reservation.caravanContactsCompletedAt
  if (step === 'insurance') return reservation.insuranceCompletedAt
  if (step === 'placement') return reservation.placementCompletedAt ?? null
  return reservation.completedAt
}

export function stepHasProgress(step: ReservationStepCode, reservation: ReservationStepDates) {
  if (step === 'travel') {
    return Boolean(reservation.basicInfoCompletedAt || reservation.createdAt)
  }
  return Boolean(stepCompletedAt(step, reservation))
}

export function stepCompletedBy(
  step: ReservationStepCode,
  reservation: ReservationStepDates,
): ReservationPerson | null | undefined {
  if (step === 'travel') {
    return reservation.basicInfoCompletedBy ?? reservation.createdBy ?? null
  }
  if (step === 'review') return reservation.managementReviewedBy
  if (step === 'companions') return reservation.companionsCompletedBy
  if (step === 'contacts') return reservation.caravanContactsCompletedBy
  if (step === 'insurance') return reservation.insuranceCompletedBy
  if (step === 'placement') return reservation.placementCompletedBy
  return reservation.completedBy
}

export function stepCardDate(step: ReservationStepCode, reservation: ReservationStepDates) {
  return stepCompletedAt(step, reservation) ?? (step === 'travel' ? reservation.createdAt : null)
}

export function progressPercent(
  status: ReservationStatus,
  type: ReservationType,
  source?: ReservationStepSource,
) {
  if (status === 'COMPLETED') {
    const mashhadOn =
      (source?.features?.mashhadPlacement ??
        Boolean(source?.requestsAccommodation && !source?.internationalWorkflow)) &&
      Boolean(source?.requestsAccommodation)
    if (!mashhadOn || source?.placementStatus === 'PLACED') {
      return 100
    }
  }
  if (status === 'REJECTED' || status === 'CANCELLED' || status === 'DRAFT') {
    return status === 'DRAFT' ? 10 : 0
  }
  const steps = stepsForType(type, source)
  const current = currentStepFromStatus(status, type, source)
  const index = Math.max(0, steps.indexOf(current))
  return Math.round((index / steps.length) * 100)
}

export function listStepProgress(
  status: ReservationStatus,
  type: ReservationType,
  source?: ReservationStepSource,
) {
  const steps = stepsForType(type, source)
  if (status === 'REJECTED' || status === 'CANCELLED') {
    return { currentIndex: -1, total: steps.length, remaining: 0, showRemaining: false }
  }
  const current = currentStepFromStatus(status, type, source)
  const currentIndex = Math.max(0, steps.indexOf(current))
  const remaining = Math.max(0, steps.length - currentIndex - 1)
  return { currentIndex, total: steps.length, remaining, showRemaining: remaining > 0 }
}

export function settingsEnabledKey(type: ReservationType) {
  if (type === 'INDIVIDUAL') return 'individualEnabled' as const
  if (type === 'GROUP') return 'groupEnabled' as const
  return 'caravanEnabled' as const
}

export function settingsTypeCountriesKey(type: ReservationType) {
  if (type === 'INDIVIDUAL') return 'individualCountries' as const
  if (type === 'GROUP') return 'groupCountries' as const
  return 'caravanCountries' as const
}

export function isReceptionTypeAvailable(
  settings:
    | {
        individualEnabled: boolean
        groupEnabled: boolean
        caravanEnabled: boolean
        individualCountries?: { id: string }[]
        groupCountries?: { id: string }[]
        caravanCountries?: { id: string }[]
      }
    | undefined,
  type: ReservationType,
  originCountryId?: string | null,
) {
  if (!settings?.[settingsEnabledKey(type)]) return false
  if (!originCountryId) return true
  return (settings[settingsTypeCountriesKey(type)] ?? []).some(
    (country) => country.id === originCountryId,
  )
}

/** Pilgrim origin country from party city or applicant profile — not from walking route. */
export function pilgrimOriginCountryId(options: {
  userCountryId?: string | null
  caravanCity?: { province?: { countryId?: string } | null } | null
  groupCity?: { province?: { countryId?: string } | null } | null
}): string | undefined {
  const partyCountry =
    options.caravanCity?.province?.countryId ??
    options.groupCity?.province?.countryId
  if (partyCountry) return partyCountry
  return options.userCountryId ?? undefined
}

export function validReturnStatuses(type: ReservationType): ReservationStatus[] {
  if (type === 'INDIVIDUAL') return ['DRAFT', 'INSURANCE']
  if (type === 'GROUP') return ['DRAFT', 'COMPANIONS', 'INSURANCE']
  return ['DRAFT', 'COMPANIONS', 'CARAVAN_CONTACTS', 'INSURANCE']
}

const rewindStatusOrder: ReservationStatus[] = [
  'DRAFT',
  'PENDING_MANAGEMENT_REVIEW',
  'COMPANIONS',
  'CARAVAN_CONTACTS',
  'INSURANCE',
  'COMPLETED',
]

function statusRank(status: ReservationStatus) {
  return rewindStatusOrder.indexOf(status)
}

/** Stages management can rewind a file to, from its current status. */
export function validRewindStatuses(
  type: ReservationType,
  status: ReservationStatus,
): ReservationStatus[] {
  if (status === 'CANCELLED') return []
  const allowed = validReturnStatuses(type)
  if (status === 'REJECTED') return allowed
  const currentRank = statusRank(status)
  if (currentRank < 0) return []
  return allowed.filter((item) => statusRank(item) < currentRank)
}

export const CAPACITY_WARNING_RATIO = 0.8

export function capacityKey(type: ReservationType) {
  if (type === 'INDIVIDUAL') return 'individual' as const
  if (type === 'GROUP') return 'group' as const
  return 'caravan' as const
}

export function isInsuranceAccepted(status: ReservationMemberInsuranceStatus) {
  return status === 'APPROVED'
}

export function insurancePaidMethodLabel(
  method: ReservationMemberInsurancePaidMethod | null | undefined,
  t: (key: string) => string,
) {
  if (!method) return null
  return t(`reservations.insurancePaidMethods.${method}`)
}

export function canPayInsurance(status: ReservationMemberInsuranceStatus) {
  return status === 'PENDING' || status === 'REJECTED'
}

export function summarizeInsurance(
  members: {
    insuranceStatus: ReservationMemberInsuranceStatus
    insurancePaidAt?: string | null
    insurancePaidAmount?: number | null
  }[],
  fallbackPremium = 0,
) {
  const pending = members.filter((item) => item.insuranceStatus === 'PENDING').length
  const paid = members.filter((item) => item.insuranceStatus === 'PAID').length
  const approved = members.filter((item) => item.insuranceStatus === 'APPROVED').length
  const rejected = members.filter((item) => item.insuranceStatus === 'REJECTED').length
  const submitted = members.filter(
    (item) => item.insuranceStatus === 'PAID' || isInsuranceAccepted(item.insuranceStatus),
  )
  const paidAmount = submitted.reduce(
    (sum, item) => sum + (item.insurancePaidAmount ?? fallbackPremium),
    0,
  )
  const lastPaidAt =
    members
      .map((item) => item.insurancePaidAt)
      .filter((value): value is string => Boolean(value))
      .sort()
      .at(-1) ?? null
  return {
    total: members.length,
    pending,
    paid,
    approved,
    rejected,
    paidAmount,
    lastPaidAt,
    completed: members.length > 0 && pending === 0 && paid === 0 && rejected === 0 && approved === members.length,
  }
}

/** Owner create-wizard draft (never submitted / not admin-returned). */
/** Rejected or cancelled files never block opening a new file in the same year. */
export function isInactiveReservationStatus(status: ReservationStatus) {
  return status === 'REJECTED' || status === 'CANCELLED'
}

export function isOwnerCreateDraft(reservation: {
  status: ReservationStatus
  returnedToStatus?: ReservationStatus | null
}) {
  return reservation.status === 'DRAFT' && !reservation.returnedToStatus
}

/** Owner may permanently delete a never-submitted draft or a cancelled file. */
export function canOwnerHardDelete(
  reservation: {
    status: ReservationStatus
    returnedToStatus?: ReservationStatus | null
    createdBy?: { id: string } | null
    caravanManager?: { id: string } | null
  },
  userId: string | null | undefined,
) {
  if (!userId) return false
  const owner =
    reservation.createdBy?.id === userId || reservation.caravanManager?.id === userId
  if (!owner) return false
  return isOwnerCreateDraft(reservation) || reservation.status === 'CANCELLED'
}

export function canAdjustApprovedCapacity(
  type: ReservationType,
  status: ReservationStatus,
) {
  if (type === 'INDIVIDUAL') return false
  return (
    status === 'COMPANIONS' ||
    status === 'CARAVAN_CONTACTS' ||
    status === 'INSURANCE'
  )
}

export function applicantSectionKey(type: ReservationType) {
  if (type === 'CARAVAN') return 'reservations.applicantSectionCaravan'
  if (type === 'GROUP') return 'reservations.applicantSectionGroup'
  return 'reservations.applicantSectionIndividual'
}

export function applicantHintKey(type: ReservationType) {
  if (type === 'CARAVAN') return 'reservations.applicantHintCaravan'
  if (type === 'GROUP') return 'reservations.applicantHintGroup'
  return 'reservations.applicantHintIndividual'
}

export function createWizardPath(
  draftId: string,
  base: '/my-reservations' | '/reservations' = '/my-reservations',
  forUserId?: string,
) {
  const params = new URLSearchParams({ draft: draftId })
  if (forUserId) params.set('forUser', forUserId)
  return `${base}/new?${params.toString()}`
}

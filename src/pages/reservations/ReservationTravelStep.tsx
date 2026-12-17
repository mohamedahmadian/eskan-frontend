import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { confirmToast } from '../../components/ui/confirmToast'
import { AppForm, Button, cardClassName } from '../../components/ui/Form'
import { api, getApiErrorMessage } from '../../lib/api'
import { formatNumber } from '../../lib/datetime'
import { useGeoName } from '../../lib/geo'
import type { ReceptionSettings, Reservation, WalkingRoute } from '../../types/app'
import {
  ReservationTravelFields,
  travelDatesError,
  walkingRouteOriginError,
  focusWalkingRouteField,
  type TravelValues,
} from './ReservationTravelFields'
import {
  fetchSubjectReservationSpans,
} from './reservation-date-overlap'
import { useCaravanNewHeadcountLimit } from './caravan-headcount-limit'
import {
  workingHeadcount,
  requestedHeadcount,
  pilgrimOriginCountryId,
  showSimBankRequests,
  leaderCountError,
  partyLeaderGender,
} from './reservation-steps'
import { ReservationCaravanLicenseStep, type CaravanPermitDraft } from './ReservationCaravanLicenseStep'
import { TravelSubStepBar } from './TravelSubStepBar'
import {
  inferTravelSubMaxReached,
  travelSubStepsForType,
  type TravelSubStep,
} from './travel-sub-steps'
import type { PartyItemSnapshot } from './ReservationPartyFields'

export function ReservationTravelStep({
  reservation,
  onChanged,
  mode = 'owner',
}: {
  reservation: Reservation
  onChanged: () => void
  mode?: 'owner' | 'admin'
}) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const nameOf = useGeoName()
  const queryClient = useQueryClient()
  const locked = mode === 'owner' && Boolean(reservation.basicInfoLockedAt)
  const sendForReview = reservation.status === 'DRAFT'
  const dualCounts = mode === 'admin'
  const counts = workingHeadcount(reservation)
  const requested = requestedHeadcount(reservation)
  const [values, setValues] = useState<TravelValues>({
    provinceId: reservation.originCity?.provinceId ?? '',
    originCityId: reservation.originCity?.id ?? '',
    walkingRouteId: reservation.walkingRoute?.id ?? '',
    stayStartDate: reservation.stayStartDate ?? '',
    stayEndDate: reservation.stayEndDate ?? '',
    walkingStartDate: reservation.walkingStartDate ?? '',
    arrivalPeriod: reservation.arrivalPeriod ?? 'AFTER_NOON',
    maleCount: String(counts.male),
    femaleCount: String(counts.female),
    requestedMaleCount: String(requested.male),
    requestedFemaleCount: String(requested.female),
    caravanId: reservation.caravan?.id ?? '',
    groupId: reservation.group?.id ?? '',
    requestsAccommodation: reservation.requestsAccommodation ?? true,
    requestsBus: reservation.requestsBus ?? true,
    requestsSimCard: reservation.requestsSimCard ?? false,
    requestsBankCard: reservation.requestsBankCard ?? false,
    specialServices: reservation.specialServices ?? '',
  })
  const selectedParty: PartyItemSnapshot | null =
    reservation.type === 'CARAVAN' && reservation.caravan
      ? {
          id: reservation.caravan.id,
          name: reservation.caravan.name,
          city: reservation.caravan.city,
        }
      : reservation.type === 'GROUP' && reservation.group
        ? {
            id: reservation.group.id,
            name: reservation.group.name,
            maleCount: reservation.group.maleCount ?? 0,
            femaleCount: reservation.group.femaleCount ?? 0,
            totalCount: reservation.group.totalCount ?? 0,
            city: reservation.group.city,
          }
        : null
  const showLicense = reservation.type === 'CARAVAN' && !showSimBankRequests(reservation)
  const savedPermit: CaravanPermitDraft = {
    source: reservation.permitSource ?? '',
    issuedLicenseId: reservation.issuedLicenseId ?? '',
    permitImageId: reservation.permitImageId ?? '',
  }
  const [permitDraft, setPermitDraft] = useState<CaravanPermitDraft>(savedPermit)
  const permitEditable =
    mode === 'admin' || (!locked && reservation.permitStatus !== 'APPROVED')
  const permitChanged =
    permitDraft.source !== savedPermit.source ||
    permitDraft.issuedLicenseId !== savedPermit.issuedLicenseId ||
    permitDraft.permitImageId !== savedPermit.permitImageId
  const subSteps = useMemo(
    () => travelSubStepsForType(reservation.type, { license: showLicense }),
    [reservation.type, showLicense],
  )
  const inferredMax = useMemo(
    () => inferTravelSubMaxReached(reservation.type, values, { license: showLicense }),
    [reservation.type, values, showLicense],
  )
  const [subStep, setSubStep] = useState<TravelSubStep>(() => subSteps[0])
  const [maxReached, setMaxReached] = useState<TravelSubStep>(() =>
    mode === 'admin' || locked ? subSteps[subSteps.length - 1] : inferredMax,
  )
  const activeSubStep = subSteps.includes(subStep)
    ? subStep
    : subStep === 'optional'
      ? 'dates'
      : subSteps[0]
  const stepIndex = subSteps.indexOf(activeSubStep)
  const maxReachedIndex = Math.max(stepIndex, subSteps.indexOf(maxReached), subSteps.indexOf(inferredMax))
  const effectiveMax = subSteps[Math.min(maxReachedIndex, subSteps.length - 1)] ?? subSteps[0]
  const lastStep = stepIndex >= subSteps.length - 1

  const pilgrimCountryId = useMemo(
    () =>
      pilgrimOriginCountryId({
        userCountryId: reservation.originCountry?.id,
        caravanCity: reservation.caravan?.city,
        groupCity: reservation.group?.city,
      }),
    [reservation.originCountry?.id, reservation.caravan?.city, reservation.group?.city],
  )

  const applicant = reservation.createdBy
  const existingReservationsQuery = useQuery({
    queryKey: [
      'reservations',
      'date-overlap',
      mode,
      applicant.id,
      applicant.nationalId ?? '',
    ],
    enabled: Boolean(applicant.id),
    queryFn: () =>
      fetchSubjectReservationSpans({
        forSelf: mode === 'owner',
        subjectId: applicant.id,
        subjectNationalId: applicant.nationalId,
      }),
  })
  const occasionSettings = useQuery({
    queryKey: ['reception-settings', reservation.year],
    queryFn: async () => {
      const { data } = await api.get<ReceptionSettings>(`/reception-settings/${reservation.year}`)
      return data
    },
  })
  const imamRezaMartyrdomDate = occasionSettings.data?.imamRezaMartyrdomDate ?? null
  const prophetDemiseDate = occasionSettings.data?.prophetDemiseDate ?? null
  const selectedCaravanId = values.caravanId || reservation.caravanId || ''
  const caravanLimitEnabled = reservation.type === 'CARAVAN' && Boolean(selectedCaravanId)
  const caravanLimit = useCaravanNewHeadcountLimit({
    year: reservation.year,
    caravanId: selectedCaravanId,
    excludeId: reservation.id,
    enabled: caravanLimitEnabled,
  })
  const caravanMax =
    caravanLimitEnabled && caravanLimit.data?.applies
      ? (caravanLimit.data.max ?? undefined)
      : undefined
  const datesOverlapError = useMemo(() => {
    if (!existingReservationsQuery.data) return null
    if (travelDatesError(values, t, { imamRezaMartyrdomDate, prophetDemiseDate })) return null
    return travelDatesError(values, t, {
      others: existingReservationsQuery.data,
      excludeId: reservation.id,
      imamRezaMartyrdomDate,
      prophetDemiseDate,
    })
  }, [
    existingReservationsQuery.data,
    imamRezaMartyrdomDate,
    prophetDemiseDate,
    reservation.id,
    t,
    values,
  ])

  const submit = useMutation({
    mutationFn: async () => {
      if (!locked) {
        await api.patch(
          `/reservations/${reservation.id}`,
          travelPayload(reservation.type, values, dualCounts),
        )
      }
      if (showLicense && permitEditable && permitChanged && permitDraft.source) {
        await api.patch(`/reservations/${reservation.id}/permit`, permitPayload(permitDraft))
      }
      if (sendForReview) {
        await api.post(`/reservations/${reservation.id}/submit`)
      }
    },
    onSuccess: () => {
      toast.success(
        sendForReview
          ? t('reservations.submitted')
          : t('reservations.updated'),
      )
      onChanged()
    },
    onError: (error) => toast.error(getApiErrorMessage(error, t('common.error'))),
  })

  async function assertTravelDates() {
    try {
      const others =
        existingReservationsQuery.data ??
        (await existingReservationsQuery.refetch()).data ??
        []
      const dateError = travelDatesError(values, t, {
        others,
        excludeId: reservation.id,
        imamRezaMartyrdomDate,
        prophetDemiseDate,
      })
      if (dateError) {
        toast.error(dateError)
        if (!values.walkingRouteId) focusWalkingRouteField()
        return false
      }
      if (
        (activeSubStep === 'dates' || activeSubStep === 'optional') &&
        values.walkingRouteId &&
        pilgrimCountryId
      ) {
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

  function countTotal() {
    if (dualCounts && reservation.type !== 'INDIVIDUAL') {
      return (
        (Number(values.requestedMaleCount) || 0) + (Number(values.requestedFemaleCount) || 0)
      )
    }
    return (Number(values.maleCount) || 0) + (Number(values.femaleCount) || 0)
  }

  async function assertCurrentSubStep() {
    if (locked) return true
    if (activeSubStep === 'count') {
      if (countTotal() <= 0) {
        toast.error(t('reservations.countInvalid'))
        return false
      }
      const leaderGender = partyLeaderGender(
        reservation.type,
        reservation.type === 'CARAVAN'
          ? reservation.caravanManager
          : reservation.group?.manager,
      )
      const male = Number(values.maleCount) || 0
      const female = Number(values.femaleCount) || 0
      const requestedMale = Number(values.requestedMaleCount) || 0
      const requestedFemale = Number(values.requestedFemaleCount) || 0
      const leaderError =
        leaderCountError(
          reservation.type,
          leaderGender,
          dualCounts ? requestedMale : male,
          dualCounts ? requestedFemale : female,
        ) ||
        (dualCounts ? leaderCountError(reservation.type, leaderGender, male, female) : null)
      if (leaderError) {
        toast.error(
          t('reservations.countLeaderMin', {
            role: t(leaderError.roleKey),
            people: t(leaderError.peopleKey),
          }),
        )
        return false
      }
      if (caravanLimitEnabled && caravanLimit.isPending) return false
      if (caravanMax && countTotal() > caravanMax) {
        toast.error(
          t('reservations.caravanMaxExceeded', {
            count: formatNumber(caravanMax, locale),
          }),
        )
        return false
      }
      return true
    }
    if (activeSubStep === 'party') {
      if (reservation.type === 'GROUP' && !values.groupId) {
        toast.error(t('reservations.groupRequired'))
        return false
      }
      if (reservation.type === 'CARAVAN' && !values.caravanId) {
        toast.error(t('reservations.caravanRequired'))
        return false
      }
      return true
    }
    if (activeSubStep === 'dates') {
      return assertTravelDates()
    }
    if (activeSubStep === 'license') {
      return assertPermit()
    }
    return true
  }

  function assertPermit() {
    if (!showLicense || !permitEditable) return true
    if (permitDraft.source === 'CONFIRMED') return true
    if (permitDraft.source === 'ISSUED_LICENSE' && !permitDraft.issuedLicenseId) {
      toast.error(t('reservations.permitIssuedRequired'))
      return false
    }
    if (permitDraft.source === 'UPLOAD' && !permitDraft.permitImageId) {
      toast.error(t('reservations.permitImageRequired'))
      return false
    }
    if (!permitDraft.source && sendForReview) {
      toast.error(t('reservations.permitRequired'))
      return false
    }
    return true
  }

  async function assertAllForSubmit() {
    if (!assertPermit()) {
      setSubStep('license')
      return false
    }
    if (locked) return true
    if (countTotal() <= 0) {
      toast.error(t('reservations.countInvalid'))
      return false
    }
    if (reservation.type === 'GROUP' && !values.groupId) {
      toast.error(t('reservations.groupRequired'))
      return false
    }
    if (reservation.type === 'CARAVAN' && !values.caravanId) {
      toast.error(t('reservations.caravanRequired'))
      return false
    }
    return assertTravelDates()
  }

  function goToSubStep(next: TravelSubStep) {
    const target = subSteps.indexOf(next)
    if (target < 0 || target > maxReachedIndex) return
    setSubStep(next)
  }

  function advanceMax(to: TravelSubStep) {
    const toIndex = subSteps.indexOf(to)
    if (toIndex > subSteps.indexOf(maxReached)) {
      setMaxReached(to)
    }
  }

  async function goNext() {
    if (!(await assertCurrentSubStep())) return
    if (lastStep) return
    const next = subSteps[stepIndex + 1]
    advanceMax(next)
    setSubStep(next)
  }

  function goPrev() {
    if (stepIndex <= 0) return
    setSubStep(subSteps[stepIndex - 1])
  }

  async function runSubmit() {
    if (!(await assertAllForSubmit())) return
    if (!sendForReview) {
      submit.mutate()
      return
    }
    confirmToast({
      title: t('reservations.confirmSubmitForReview'),
      confirmLabel: t('reservations.submitTravel'),
      cancelLabel: t('common.cancel'),
      onConfirm: () => submit.mutate(),
    })
  }

  return (
    <div className="space-y-4">
      <TravelSubStepBar
        current={activeSubStep}
        maxReached={effectiveMax}
        steps={subSteps}
        type={reservation.type}
        onSelect={goToSubStep}
      />
      <AppForm
        key={activeSubStep}
        autoFocusFirst={false}
        data-enter-immediate={
          activeSubStep === 'dates' || activeSubStep === 'services' ? '' : undefined
        }
        onSubmit={(event) => {
          event.preventDefault()
          if (lastStep) {
            runSubmit()
            return
          }
          goNext()
        }}
        className={`space-y-4 p-6 ${cardClassName}`}
      >
        {mode === 'admin' ? (
          <p className="text-sm text-ink-500">{t('reservations.adminEditHint')}</p>
        ) : locked ? (
          <p className="text-sm text-ink-500">{t('reservations.lockedHint')}</p>
        ) : null}
        {activeSubStep === 'license' && reservation.caravanId ? (
          <fieldset disabled={!permitEditable} className="min-w-0">
            <ReservationCaravanLicenseStep
              caravanId={reservation.caravanId}
              year={reservation.year}
              value={permitDraft}
              allowConfirmed={mode === 'admin'}
              onChange={(patch) => setPermitDraft((current) => ({ ...current, ...patch }))}
            />
          </fieldset>
        ) : null}
        <ReservationTravelFields
          values={values}
          imamRezaMartyrdomDate={imamRezaMartyrdomDate}
          prophetDemiseDate={prophetDemiseDate}
          onChange={(patch) =>
            setValues((current) => {
              const next = { ...current, ...patch }
              if (dualCounts && reservation.type !== 'INDIVIDUAL') {
                if (
                  patch.requestedMaleCount !== undefined &&
                  current.maleCount === current.requestedMaleCount
                ) {
                  next.maleCount = patch.requestedMaleCount
                }
                if (
                  patch.requestedFemaleCount !== undefined &&
                  current.femaleCount === current.requestedFemaleCount
                ) {
                  next.femaleCount = patch.requestedFemaleCount
                }
              }
              return next
            })
          }
          type={reservation.type}
          locked={locked}
          countryId={pilgrimCountryId}
          activeSubStep={activeSubStep}
          dualCounts={dualCounts}
          selectedParty={selectedParty}
          reservationId={mode === 'admin' ? reservation.id : undefined}
          datesError={datesOverlapError}
          simCardRequestCount={reservation.simCardRequestCount ?? 0}
          bankCardRequestCount={reservation.bankCardRequestCount ?? 0}
          showSimBankRequests={showSimBankRequests(reservation)}
          year={reservation.year}
          allowCreateCaravan={occasionSettings.data?.caravanCreateInReception === true}
          caravanMax={caravanMax}
          leaderGender={partyLeaderGender(
            reservation.type,
            reservation.type === 'CARAVAN'
              ? reservation.caravanManager
              : reservation.group?.manager,
          )}
          subjectUser={
            mode === 'admin'
              ? reservation.type === 'CARAVAN' && reservation.caravanManager
                ? reservation.caravanManager
                : reservation.createdBy
              : undefined
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button
            type="submit"
            autoFocus={activeSubStep === 'services'}
            disabled={submit.isPending}
          >
            {lastStep ? (
              <>
                <Check className="size-4" aria-hidden />
                {t(sendForReview ? 'reservations.submitTravel' : 'reservations.saveTravel')}
              </>
            ) : (
              <>
                {t('reservations.nextStep')}
                <ChevronLeft className="size-4" aria-hidden />
              </>
            )}
          </Button>
          {stepIndex > 0 ? (
            <Button type="button" onClick={goPrev} disabled={submit.isPending}>
              <ChevronRight className="size-4" aria-hidden />
              {t('reservations.prevStep')}
            </Button>
          ) : null}
        </div>
      </AppForm>
    </div>
  )
}

function permitPayload(draft: CaravanPermitDraft) {
  if (draft.source === 'CONFIRMED') {
    return { permitConfirmed: true, issuedLicenseId: null, permitImageId: null }
  }
  if (draft.source === 'ISSUED_LICENSE') {
    return { permitConfirmed: false, issuedLicenseId: draft.issuedLicenseId || null, permitImageId: null }
  }
  return { permitConfirmed: false, issuedLicenseId: null, permitImageId: draft.permitImageId || null }
}

function travelPayload(
  type: Reservation['type'],
  values: TravelValues,
  dualCounts: boolean,
) {
  const base = {
    originCityId: values.originCityId || null,
    walkingRouteId: values.walkingRouteId || null,
    stayStartDate: values.stayStartDate || null,
    stayEndDate: values.stayEndDate || null,
    walkingStartDate: values.walkingStartDate || null,
    arrivalPeriod: values.arrivalPeriod || null,
    requestsAccommodation: values.requestsAccommodation,
    requestsBus: values.requestsBus,
    requestsSimCard: values.requestsSimCard,
    requestsBankCard: values.requestsBankCard,
    specialServices: values.specialServices.trim() || null,
    caravanId: type === 'CARAVAN' ? values.caravanId || null : null,
    groupId: type === 'GROUP' ? values.groupId || null : null,
  }
  if (dualCounts && type !== 'INDIVIDUAL') {
    return {
      ...base,
      requestedMaleCount: Number(values.requestedMaleCount) || 0,
      requestedFemaleCount: Number(values.requestedFemaleCount) || 0,
      maleCount: Number(values.maleCount) || 0,
      femaleCount: Number(values.femaleCount) || 0,
    }
  }
  return {
    ...base,
    maleCount: Number(values.maleCount) || 0,
    femaleCount: Number(values.femaleCount) || 0,
  }
}

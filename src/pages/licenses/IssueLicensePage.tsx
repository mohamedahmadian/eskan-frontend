import {
  AlignLeft,
  Building2,
  CalendarDays,
  Check,
  FileBadge2,
  FileImage,
  IdCard,
  MapPin,
  Phone,
  Tent,
  UserRound,
} from 'lucide-react'
import { DateObject } from 'react-multi-date-picker'
import gregorian from 'react-date-object/calendars/gregorian'
import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  AppForm,
  Button,
  FormActions,
  FormField,
  PageHeader,
  fieldClassName,
  formShellClassName,
} from '../../components/ui/Form'
import {
  FormCard,
  FormEmptyHint,
  FormFactTile,
  FormMetaChip,
  FormSectionTitle,
} from '../../components/ui/FormLayout'
import { FileDropField } from '../../components/ui/FileDropField'
import { SearchBar } from '../../components/ui/ListControls'
import { PersianDateField } from '../../components/ui/PersianDateField'
import { api, getApiErrorMessage, getImageUrl } from '../../lib/api'
import { localizeDigits, toIsoDateOnly, toLatinDigits } from '../../lib/datetime'
import { optimizeImageFile } from '../../lib/optimize-image'
import { useGeoName } from '../../lib/geo'
import { isValidIranianNationalId } from '../../lib/national-id'
import type {
  CaravanManagerLookup,
  CaravanManagerLookupResult,
  IssuedLicenseCaravan,
} from '../../types/app'
import { CaravanStatusBadge } from '../caravans/CaravanStatusBadge'

function isNationalIdQuery(value: string) {
  const digits = toLatinDigits(value.trim()).replace(/[\s-]/g, '')
  return /^\d{9,10}$/.test(digits)
}

function emptyToNull(value: string) {
  const trimmed = value.trim()
  return trimmed.length ? trimmed : null
}

function todayIso() {
  return toIsoDateOnly(new DateObject({ calendar: gregorian }))
}

export function IssueLicensePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const nameOf = useGeoName()
  const [term, setTerm] = useState('')
  const [matches, setMatches] = useState<CaravanManagerLookup[] | null>(null)
  const [looking, setLooking] = useState(false)
  const [caravanId, setCaravanId] = useState('')
  const [description, setDescription] = useState('')
  const [issuedAt, setIssuedAt] = useState(todayIso())
  const [fileId, setFileId] = useState('')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  const caravanOptions = (matches ?? []).flatMap((item) =>
    item.caravans.map((caravan) => ({
      caravan,
      manager: item.manager,
      label:
        (matches?.length ?? 0) > 1
          ? `${caravan.name} — ${item.manager.fullName}`
          : caravan.name,
    })),
  )
  const onlyCaravan = caravanOptions.length === 1 ? caravanOptions[0] : null
  const selectedOption =
    onlyCaravan ?? caravanOptions.find((item) => item.caravan.id === caravanId) ?? null
  const selectedCaravanId = selectedOption?.caravan.id ?? ''
  const selectedCaravan = selectedOption?.caravan ?? null
  const selectedManager =
    matches?.length === 1 ? matches[0].manager : (selectedOption?.manager ?? null)
  const empty = '—'

  function clearLookup() {
    setMatches(null)
    setCaravanId('')
  }

  async function onLookup() {
    const q = term.trim()
    if (q.length < 2) {
      toast.error(t('licenses.lookupRequired'))
      return
    }
    if (isNationalIdQuery(q) && !isValidIranianNationalId(q)) {
      toast.error(t('licenses.nationalIdInvalid'))
      return
    }
    setLooking(true)
    clearLookup()
    try {
      const { data } = await api.get<CaravanManagerLookupResult>('/issued-licenses/lookup', {
        params: { q },
      })
      const items = data.items.map((item) => ({
        ...item,
        caravans: item.caravans.filter((caravan) => caravan.isActive),
      }))
      const allCaravans = items.flatMap((item) => item.caravans)
      const named =
        items.length === 1
          ? items[0].caravans.filter((caravan) => caravan.name.includes(q))
          : []
      const nextCaravanId =
        allCaravans.length === 1
          ? allCaravans[0].id
          : named.length === 1
            ? named[0].id
            : ''
      setMatches(items)
      setCaravanId(nextCaravanId)
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('licenses.managerNotFound')))
    } finally {
      setLooking(false)
    }
  }

  async function onUpload(file: File) {
    setUploading(true)
    try {
      const optimized = await optimizeImageFile(file)
      const body = new FormData()
      body.append('file', optimized)
      const { data } = await api.post<{ id: string }>('/images', body)
      setFileId(data.id)
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common.error')))
    } finally {
      setUploading(false)
    }
  }

  async function onIssue(event: FormEvent) {
    event.preventDefault()
    if (!selectedManager || !selectedCaravanId) return
    if (!issuedAt) {
      toast.error(t('licenses.issuedAtRequired'))
      return
    }
    setSaving(true)
    try {
      const { data } = await api.post<{ id: string }>('/issued-licenses', {
        caravanId: selectedCaravanId,
        issuedAt,
        description: emptyToNull(description),
        fileId: emptyToNull(fileId),
      })
      toast.success(t('licenses.issued'))
      navigate(`/licenses/issued/${data.id}`)
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common.error')))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={`${formShellClassName} space-y-4`}>
      <PageHeader
        icon={FileBadge2}
        title={t('menus.issueLicense')} subtitle={t('licenses.issueSubtitle')} />

      <SearchBar
        inputId="license-issue-search"
        term={term}
        onTermChange={setTerm}
        onSubmit={() => {
          if (!looking) void onLookup()
        }}
        label={t('licenses.lookup')}
        placeholder={t('licenses.lookupPlaceholder')}
      />

      {matches ? (
        <div
          className={
            selectedManager
              ? 'grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]'
              : undefined
          }
        >
          {selectedManager ? (
            <FormCard
              icon={UserRound}
              title={t('licenses.managerInfo')}
              subtitle={selectedManager.fullName}
              chips={
                <>
                  {selectedManager.nationalId ? (
                    <FormMetaChip icon={IdCard} copyValue={selectedManager.nationalId} />
                  ) : null}
                  {selectedManager.phone ? (
                    <FormMetaChip icon={Phone} copyValue={selectedManager.phone} />
                  ) : null}
                  {selectedManager.city ? (
                    <FormMetaChip icon={MapPin} label={nameOf(selectedManager.city)} />
                  ) : null}
                </>
              }
            >
              <div className="space-y-3 p-5 sm:p-6">
                <div className="flex items-center gap-4 rounded-2xl border border-teal-100 bg-gradient-to-e from-teal-50 to-white p-3">
                  <ManagerPhoto
                    photoId={selectedManager.photoId}
                    firstName={selectedManager.firstName}
                    lastName={selectedManager.lastName}
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[11px] text-ink-500">
                      <MapPin className="size-3.5 text-teal-600" aria-hidden />
                      {t('geo.city')}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-ink-900">
                      {selectedManager.city ? nameOf(selectedManager.city) : empty}
                    </p>
                  </div>
                </div>
                <div className="grid gap-2 sm:gap-3">
                  <FormFactTile
                    icon={UserRound}
                    label={t('users.fullName')}
                    value={selectedManager.fullName}
                    tone="teal"
                  />
                  <FormFactTile
                    icon={IdCard}
                    label={t('users.nationalId')}
                    copyValue={selectedManager.nationalId}
                    tone="mint"
                  />
                  <FormFactTile
                    icon={Phone}
                    label={t('users.phone')}
                    copyValue={selectedManager.phone}
                    tone="ink"
                  />
                </div>
              </div>
            </FormCard>
          ) : null}

          <FormCard
            icon={FileBadge2}
            title={t('menus.issueLicense')}
            subtitle={t('licenses.caravanInfo')}
          >
            <AppForm onSubmit={onIssue} className="space-y-5 p-5 sm:p-6">
              {caravanOptions.length ? (
                <>
                  {caravanOptions.length > 1 ? (
                    <FormField icon={Tent} label={t('licenses.caravan')}>
                      <div className="relative">
                        <div
                          className="flex flex-wrap gap-2"
                          role="radiogroup"
                          aria-label={t('licenses.selectCaravan')}
                        >
                          {caravanOptions.map((item) => {
                            const selected = item.caravan.id === selectedCaravanId
                            return (
                              <Button
                                key={item.caravan.id}
                                type="button"
                                variant={selected ? 'soft' : 'ghost'}
                                data-enter-ignore=""
                                aria-pressed={selected}
                                onClick={() => setCaravanId(item.caravan.id)}
                              >
                                {selected ? (
                                  <Check className="size-4" aria-hidden />
                                ) : (
                                  <Tent className="size-4" aria-hidden />
                                )}
                                {item.label}
                              </Button>
                            )
                          })}
                        </div>
                        <input
                          tabIndex={-1}
                          required
                          value={selectedCaravanId}
                          onChange={() => undefined}
                          aria-hidden
                          className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0"
                        />
                      </div>
                    </FormField>
                  ) : null}

                  {selectedCaravan ? <CaravanSummary caravan={selectedCaravan} /> : null}

                  <div className="space-y-4">
                    <FormSectionTitle icon={FileBadge2}>
                      {t('licenses.licenseInfo')}
                    </FormSectionTitle>
                    <FormField
                      icon={AlignLeft}
                      label={t('licenses.description')}
                      htmlFor="license-notes"
                    >
                      <textarea
                        id="license-notes"
                        className={fieldClassName}
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </FormField>
                    <FormField
                      icon={CalendarDays}
                      label={t('licenses.issuedAt')}
                      htmlFor="license-issuedAt"
                    >
                      <PersianDateField
                        id="license-issuedAt"
                        value={issuedAt}
                        onChange={(next) => setIssuedAt(next ?? '')}
                      />
                    </FormField>
                    <FormField icon={FileImage} label={t('licenses.file')} htmlFor="license-file">
                      <FileDropField
                        id="license-file"
                        accept="image/jpeg,image/png,image/webp,image/*"
                        maxBytes={8 * 1024 * 1024}
                        uploading={uploading}
                        previewUrl={fileId ? getImageUrl(fileId) : undefined}
                        onFile={onUpload}
                        onClear={() => setFileId('')}
                      />
                    </FormField>
                  </div>

                  <FormActions submitLabel={t('licenses.issue')} submitting={saving} />
                </>
              ) : (
                <FormEmptyHint>{t('licenses.noCaravans')}</FormEmptyHint>
              )}
            </AppForm>
          </FormCard>
        </div>
      ) : null}
    </div>
  )
}

function ManagerPhoto({
  photoId,
  firstName,
  lastName,
}: {
  photoId?: string | null
  firstName: string
  lastName: string
}) {
  if (photoId) {
    return (
      <img
        src={getImageUrl(photoId)}
        alt=""
        className="size-20 shrink-0 rounded-2xl object-cover shadow-[0_10px_22px_rgba(46,189,182,0.28)] ring-2 ring-white"
      />
    )
  }
  const initials = `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}` || '؟'
  return (
    <span className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-teal-500 text-lg font-bold text-white shadow-[0_10px_22px_rgba(46,189,182,0.28)]">
      {initials}
    </span>
  )
}

function CaravanSummary({ caravan }: { caravan: IssuedLicenseCaravan }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const nameOf = useGeoName()
  const empty = '—'
  const cityLabel = `${nameOf(caravan.city)}${
    caravan.city.province ? ` — ${nameOf(caravan.city.province)}` : ''
  }`

  return (
    <div>
      <FormSectionTitle icon={Building2}>{t('licenses.caravanInfo')}</FormSectionTitle>
      <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
        <FormFactTile icon={Tent} label={t('caravans.name')} value={caravan.name} tone="teal" />
        <FormFactTile icon={MapPin} label={t('geo.city')} value={cityLabel} tone="mint" />
        <FormFactTile
          icon={Phone}
          label={t('caravans.officePhone')}
          value={
            caravan.officePhone ? localizeDigits(caravan.officePhone, locale) : empty
          }
          empty={!caravan.officePhone}
          tone="ink"
        />
        <FormFactTile
          icon={IdCard}
          label={t('caravans.licenseNumber')}
          value={
            caravan.licenseNumber ? localizeDigits(caravan.licenseNumber, locale) : empty
          }
          empty={!caravan.licenseNumber}
          tone="teal"
        />
        <FormFactTile
          icon={MapPin}
          label={t('caravans.officeAddress')}
          value={caravan.officeAddress || empty}
          empty={!caravan.officeAddress}
          tone="mint"
          className="sm:col-span-2"
        />
        <FormFactTile
          icon={Building2}
          label={t('users.status')}
          value={<CaravanStatusBadge status={caravan.status} isActive={caravan.isActive} />}
          tone={caravan.status === 'PENDING_REVIEW' ? 'ink' : caravan.isActive ? 'teal' : 'ink'}
        />
      </div>
    </div>
  )
}

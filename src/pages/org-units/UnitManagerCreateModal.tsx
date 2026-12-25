import { IdCard, KeyRound, Smartphone, UserRound, UserRoundPlus } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { AppModal } from '../../components/ui/AppModal'
import { AppForm, FormActions, FormField, fieldClassName } from '../../components/ui/Form'
import { FormCard, formCardBodyClassName } from '../../components/ui/FormLayout'
import { api, getApiErrorMessage } from '../../lib/api'
import { parseDigitString } from '../../lib/datetime'
import { isPhoneReady } from '../../lib/identity'
import { isValidIranianNationalId, normalizeNationalId } from '../../lib/national-id'
import type { ManagedUser } from '../../types/app'

const DEFAULT_PASSWORD = '11111111'

export function UnitManagerCreateModal({
  onClose,
  onCreated,
}: {
  onClose: () => void
  onCreated: (user: ManagedUser) => void
}) {
  const { t } = useTranslation()
  const [saving, setSaving] = useState(false)
  const [phone, setPhone] = useState('')
  const [nationalId, setNationalId] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [password, setPassword] = useState(DEFAULT_PASSWORD)

  async function submit(event: FormEvent) {
    event.preventDefault()
    const phoneDigits = parseDigitString(phone)
    if (!isPhoneReady(phoneDigits, true)) {
      toast.error(t('orgUnits.managerPhoneInvalid'))
      document.getElementById('unit-manager-phone')?.focus()
      return
    }
    const nationalIdDigits = nationalId.trim() ? normalizeNationalId(nationalId) : ''
    if (nationalIdDigits && !isValidIranianNationalId(nationalIdDigits)) {
      toast.error(t('orgUnits.managerNationalIdInvalid'))
      document.getElementById('unit-manager-national-id')?.focus()
      return
    }
    if (password.length < 8) {
      toast.error(t('orgUnits.managerPasswordMin'))
      document.getElementById('unit-manager-password')?.focus()
      return
    }
    setSaving(true)
    try {
      const { data } = await api.post<ManagedUser>('/org-units/managers', {
        phone: phoneDigits,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        password,
        nationalId: nationalIdDigits || null,
      })
      toast.success(t('orgUnits.managerCreated'))
      onCreated(data)
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common.error')))
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppModal
      onClose={onClose}
      closeDisabled={saving}
      ariaLabel={t('orgUnits.addManager')}
      zClassName="z-[80]"
      className="max-h-[min(92vh,44rem)] w-full max-w-lg"
    >
      <div className="overflow-y-auto">
        <FormCard
          icon={UserRoundPlus}
          title={t('orgUnits.addManager')}
          subtitle={t('orgUnits.addManagerSubtitle')}
        >
          <AppForm onSubmit={submit} className={formCardBodyClassName} autoFocusFirst>
            <FormField
              icon={Smartphone}
              label={t('orgUnits.managerPhone')}
              htmlFor="unit-manager-phone"
            >
              <input
                id="unit-manager-phone"
                className={`${fieldClassName} digit-field`}
                value={phone}
                inputMode="tel"
                dir="ltr"
                autoComplete="off"
                maxLength={11}
                required
                onChange={(e) => setPhone(parseDigitString(e.target.value).slice(0, 11))}
              />
            </FormField>
            <FormField
              icon={IdCard}
              label={t('orgUnits.managerNationalId')}
              htmlFor="unit-manager-national-id"
            >
              <input
                id="unit-manager-national-id"
                className={`${fieldClassName} digit-field`}
                value={nationalId}
                inputMode="numeric"
                dir="ltr"
                autoComplete="off"
                maxLength={10}
                onChange={(e) =>
                  setNationalId(parseDigitString(e.target.value).slice(0, 10))
                }
              />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                icon={UserRound}
                label={t('orgUnits.managerFirstName')}
                htmlFor="unit-manager-first-name"
              >
                <input
                  id="unit-manager-first-name"
                  className={fieldClassName}
                  value={firstName}
                  required
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </FormField>
              <FormField
                icon={UserRound}
                label={t('orgUnits.managerLastName')}
                htmlFor="unit-manager-last-name"
              >
                <input
                  id="unit-manager-last-name"
                  className={fieldClassName}
                  value={lastName}
                  required
                  onChange={(e) => setLastName(e.target.value)}
                />
              </FormField>
            </div>
            <FormField
              icon={KeyRound}
              label={t('orgUnits.managerPassword')}
              htmlFor="unit-manager-password"
            >
              <input
                id="unit-manager-password"
                className={`${fieldClassName} latin-field`}
                value={password}
                dir="ltr"
                autoComplete="off"
                required
                minLength={8}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p className="text-xs text-ink-500">{t('orgUnits.managerPasswordHint')}</p>
            </FormField>
            <FormActions
              submitLabel={t('orgUnits.save')}
              cancelLabel={t('orgUnits.cancel')}
              submitting={saving}
              onCancel={onClose}
            />
          </AppForm>
        </FormCard>
      </div>
    </AppModal>
  )
}

import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { FileText, Phone, Send } from 'lucide-react'
import { EitaaIcon } from '../brand/SocialBrandIcon'
import { AppModal } from '../ui/AppModal'
import {
  AppForm,
  Button,
  FormField,
  cardClassName,
  fieldClassName,
} from '../ui/Form'
import { openEitaaChat } from './openEitaaChat'

export type SmsBodyTemplate = {
  id: string
  label: string
  body: string
}

export function SmsPreviewModal({
  title,
  phone,
  body,
  sending,
  rows = 6,
  zClassName = 'z-[80]',
  templates,
  onPhoneChange,
  onBodyChange,
  onClose,
  onSend,
}: {
  title: string
  phone: string
  body: string
  sending: boolean
  rows?: number
  zClassName?: string
  templates?: SmsBodyTemplate[]
  onPhoneChange: (value: string) => void
  onBodyChange: (value: string) => void
  onClose: () => void
  onSend: () => Promise<void>
}) {
  const { t } = useTranslation()
  const [openingEitaa, setOpeningEitaa] = useState(false)
  const busy = sending || openingEitaa

  async function submit(event: FormEvent) {
    event.preventDefault()
    await onSend()
  }

  async function openEitaa() {
    setOpeningEitaa(true)
    try {
      await openEitaaChat(phone, body, t)
    } finally {
      setOpeningEitaa(false)
    }
  }

  return (
    <AppModal
      onClose={onClose}
      closeDisabled={busy}
      labelledBy="sms-preview-title"
      zClassName={zClassName}
      className={`max-h-[min(92vh,44rem)] w-full max-w-lg p-6 ${cardClassName}`}
    >
      <div className="max-h-[min(92vh,44rem)] overflow-y-auto">
        <h2 id="sms-preview-title" className="mb-4 pe-12 text-lg font-semibold text-ink-900">
          {title}
        </h2>
        <AppForm onSubmit={submit} className="space-y-4">
          <FormField icon={Phone} label={t('sms.phone')} htmlFor="sms-preview-phone">
            <input
              id="sms-preview-phone"
              className={`${fieldClassName} digit-field`}
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
              inputMode="tel"
              dir="ltr"
              required
            />
          </FormField>
          <div className="space-y-2">
            {templates?.length ? (
              <div className="flex flex-wrap gap-2">
                {templates.map((item) => {
                  const active = body === item.body
                  return (
                    <Button
                      key={item.id}
                      type="button"
                      variant={active ? 'soft' : 'ghost'}
                      disabled={busy}
                      className="!px-3 !py-1.5 !text-xs"
                      onClick={() => onBodyChange(item.body)}
                    >
                      {item.label}
                    </Button>
                  )
                })}
              </div>
            ) : null}
            <FormField icon={FileText} label={t('sms.body')} htmlFor="sms-preview-body">
              <textarea
                id="sms-preview-body"
                className={`${fieldClassName} [unicode-bidi:plaintext]`}
                rows={rows}
                value={body}
                onChange={(e) => onBodyChange(e.target.value)}
                required
              />
            </FormField>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={busy}>
              <Send className="size-4" aria-hidden />
              {t('sms.send')}
            </Button>
            <Button type="button" variant="soft" disabled={busy} onClick={() => void openEitaa()}>
              <EitaaIcon className="size-4" aria-hidden />
              {t('sms.sendEitaa')}
            </Button>
          </div>
        </AppForm>
      </div>
    </AppModal>
  )
}

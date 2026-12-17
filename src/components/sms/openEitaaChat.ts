import axios from 'axios'
import { toast } from 'sonner'
import { api, getApiErrorMessage } from '../../lib/api'
import { copyText } from '../../lib/clipboard'
import { toEitaaWebChatUrl } from '../../lib/social-links'

type Translate = (key: string, opts?: Record<string, string>) => string

export async function openEitaaChat(phone: string, body: string, t: Translate) {
  const nextPhone = phone.trim()
  const nextBody = body.trim()
  if (!nextPhone) {
    toast.error(t('sms.phoneRequired'))
    return false
  }
  if (!nextBody) {
    toast.error(t('sms.bodyRequired'))
    return false
  }
  try {
    const { data } = await api.get<{ fullName: string; eitaa: string | null }>('/sms/eitaa', {
      params: { phone: nextPhone },
    })
    const url = toEitaaWebChatUrl(data.eitaa ?? '')
    if (!url) {
      toast.error(t('sms.eitaaMissing', { name: data.fullName || '—' }))
      return false
    }
    await copyText(nextBody)
    toast.success(t('sms.eitaaCopied'))
    window.open(url, '_blank', 'noopener,noreferrer')
    return true
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      toast.error(t('sms.eitaaUserNotFound'))
      return false
    }
    toast.error(getApiErrorMessage(error, t('sms.eitaaUserNotFound')))
    return false
  }
}

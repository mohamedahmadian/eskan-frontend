import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { api } from '../../lib/api'
import type { HeadquartersAnnouncement } from '../../types/app'
import { PublicationLayout } from './PublicationLayout'

export function PublicAnnouncementPage() {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const { id } = useParams()
  const query = useQuery({
    queryKey: ['public', 'headquarters-announcements', locale, id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await api.get<HeadquartersAnnouncement>(
        `/headquarters-announcements/published/${id}`,
      )
      return data
    },
  })
  return (
    <PublicationLayout
      item={query.data}
      loading={query.isLoading}
      error={query.isError ? t('landing.announcements.notFound') : undefined}
    />
  )
}

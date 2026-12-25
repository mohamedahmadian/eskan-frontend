import {
  ArrowRight, Building2, CalendarDays, Megaphone, Newspaper, Tent, Users, type LucideIcon,
} from 'lucide-react'
import { useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { publicHomePath } from '../../lib/public-paths'
import { PublicationCover } from '../../components/brand/PublicationCover'
import { Shamsa } from '../../components/brand/Shamsa'
import { DateText } from '../../components/ui/DateText'
import { LoadingState } from '../../components/ui/Form'
import { FormEmptyHint } from '../../components/ui/FormLayout'
import { languageDir } from '../../i18n'
import type { AnnouncementAudience, HeadquartersAnnouncement, HeadquartersNews } from '../../types/app'
import { LandingShell } from './LandingShell'
import { ShrineScene } from './ShrineScene'
import './publication.css'

const audienceIcons: Record<AnnouncementAudience, LucideIcon> = {
  PILGRIMS: Users,
  CARAVAN_MANAGERS: Tent,
  ACCOMMODATION_MANAGERS: Building2,
}

type Publication = HeadquartersNews | HeadquartersAnnouncement

function PublicationArticle({ item }: { item: Publication }) {
  const { t, i18n } = useTranslation()
  const lang = item.contentLocale || i18n.language.split('-')[0]
  const dir = languageDir(lang)
  const announcement = 'audience' in item
  const CategoryIcon = announcement ? Megaphone : Newspaper
  const AudienceIcon = announcement ? audienceIcons[item.audience] : null

  return (
    <article className="publication" aria-labelledby="publication-title">
      <header className="publication-hero">
        <div className="publication-headline">
          <div className="publication-category">
            <CategoryIcon className="size-5" aria-hidden />
            {t(announcement ? 'landing.announcements.title' : 'landing.news.title')}
          </div>
          <h1 id="publication-title" lang={lang} dir={dir}>{item.title}</h1>
          <div className="publication-meta">
            {announcement && AudienceIcon && (
              <span>
                <AudienceIcon className="size-4" aria-hidden />
                {t(`landing.announcements.audiences.${item.audience}`)}
              </span>
            )}
            <time dateTime={item.publishedAt}>
              <CalendarDays className="size-4" aria-hidden />
              <DateText value={item.publishedAt} />
            </time>
          </div>
        </div>
        <div className="publication-art" aria-hidden>
          <ShrineScene variant={announcement ? 'doves' : 'pilgrims'} />
        </div>
      </header>
      <div className="publication-paper" lang={lang} dir={dir}>
        <div className="publication-ornament" aria-hidden>
          <Shamsa className="size-7" />
        </div>
        <PublicationCover
          imageId={'imageId' in item ? item.imageId : null}
          loading="eager"
          className={`publication-cover${'imageId' in item && item.imageId ? '' : ' publication-cover-default'}`}
        />
        {!announcement && item.summary && (
          <p className="publication-summary">{item.summary}</p>
        )}
        <p className="whitespace-pre-wrap">{item.body}</p>
      </div>
    </article>
  )
}

export function PublicationLayout({
  item, loading, error,
}: {
  item?: Publication
  loading: boolean
  error?: string
}) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <LandingShell>
      <div className="mx-auto w-full max-w-6xl space-y-4 px-4 pt-5 pb-14 sm:px-8 sm:pt-8">
        <Link
          to={publicHomePath(Boolean(user))}
          data-page-back
          className="inline-flex min-h-10 items-center gap-2 rounded-xl text-sm font-medium text-teal-800 hover:underline"
        >
          <ArrowRight className="size-4 ltr:rotate-180" aria-hidden />
          {t('common.back')}
        </Link>
        {loading && <LoadingState />}
        {error && <FormEmptyHint>{error}</FormEmptyHint>}
        {item && <PublicationArticle key={item.id} item={item} />}
      </div>
    </LandingShell>
  )
}

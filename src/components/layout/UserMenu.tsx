import { ChevronDown, CircleHelp, Globe, IdCard, KeyRound, LogOut, UserRound } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { getImageUrl } from '../../lib/api'
import { formatRoles, isAccommodationManager, isCaravanManager, isPilgrim } from '../../lib/roles'
import { ModalLoadingState } from '../ui/ModalLoadingState'

const PilgrimCardModal = lazy(() => import('../../pages/dashboard/PilgrimCardModal').then(m => ({ default: m.PilgrimCardModal })))

export function UserMenu() {
  const { user, logout } = useAuth()
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const locale = i18n.language.split('-')[0] ?? 'fa'
  const languageLabel =
    locale === 'en' ? t('nav.language') : `${t('nav.language')} - language`
  const [open, setOpen] = useState(false)
  const [cardOpen, setCardOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const pilgrim = isPilgrim(user)
  const isManagerUser = isCaravanManager(user) || isAccommodationManager(user)
  const [photoFailed, setPhotoFailed] = useState(false)
  const photoSrc = user?.photoId && !photoFailed ? getImageUrl(user.photoId) : undefined

  useEffect(() => {
    setPhotoFailed(false)
  }, [user?.photoId])

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    function onKey(event: KeyboardEvent) {
      if (!open || event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="flex cursor-pointer items-center gap-2 rounded-2xl border border-line bg-white px-3 py-2 text-sm shadow-sm sm:min-w-[16.5rem]"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {photoSrc ? (
          <img
            src={photoSrc}
            alt=""
            className="size-8 shrink-0 rounded-full object-cover ring-2 ring-teal-100"
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-semibold text-teal-800">
            {user?.fullName.slice(0, 1)}
          </span>
        )}
        <span className="hidden min-w-0 flex-1 text-start sm:block">
          <span className="block font-medium text-ink-900">{user?.fullName}</span>
          <span className="block text-xs text-ink-400">
            {formatRoles(user?.roles, t)}
          </span>
        </span>
        <ChevronDown className="size-4 shrink-0 text-ink-400" />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute end-0 top-full z-50 mt-2 w-56 min-w-full overflow-hidden rounded-2xl border border-line bg-white shadow-lg"
        >
          {user?.impersonating ? (
            <button
              type="button"
              role="menuitem"
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
              onClick={() => {
                setOpen(false)
                logout()
              }}
            >
              <LogOut className="size-4" />
              {t('auth.impersonateEnd')}
            </button>
          ) : (
            <>
              <Link
                to="/account"
                role="menuitem"
                className="flex cursor-pointer items-center gap-2 px-3 py-2.5 text-sm hover:bg-cream-50"
                onClick={() => setOpen(false)}
              >
                <UserRound className="size-4 text-teal-600" />
                {t('nav.account')}
              </Link>
              {user?.id ? (
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-2.5 text-sm hover:bg-cream-50"
                  onClick={() => {
                    setOpen(false)
                    setCardOpen(true)
                  }}
                >
                  <IdCard className="size-4 text-teal-600" />
                  {t(isManagerUser ? 'pilgrims.managerCardTitle' : 'pilgrims.cardTitle')}
                </button>
              ) : null}
              <Link
                to="/settings/password"
                role="menuitem"
                className="flex cursor-pointer items-center gap-2 px-3 py-2.5 text-sm hover:bg-cream-50"
                onClick={() => setOpen(false)}
              >
                <KeyRound className="size-4 text-teal-600" />
                {t('nav.changePassword')}
              </Link>
              {pilgrim ? (
                <Link
                  to="/settings/password"
                  role="menuitem"
                  className="flex cursor-pointer items-center gap-2 px-3 py-2.5 text-sm hover:bg-cream-50"
                  onClick={() => setOpen(false)}
                >
                  <CircleHelp className="size-4 text-teal-600" />
                  {t('nav.forgotPassword')}
                </Link>
              ) : null}
              <Link
                to="/settings"
                role="menuitem"
                className="flex cursor-pointer items-center gap-2 px-3 py-2.5 text-sm hover:bg-cream-50"
                onClick={() => setOpen(false)}
              >
                <Globe className="size-4 text-teal-600" />
                {languageLabel}
              </Link>
              <button
                type="button"
                role="menuitem"
                className="flex w-full cursor-pointer items-center gap-2 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                onClick={() => {
                  logout()
                  navigate('/')
                }}
              >
                <LogOut className="size-4" />
                {t('auth.logout')}
              </button>
            </>
          )}
        </div>
      ) : null}
      {cardOpen ? (
        <Suspense fallback={<ModalLoadingState onClose={() => setCardOpen(false)} />}>
          <PilgrimCardModal
            variant={isManagerUser ? 'manager' : 'pilgrim'}
            onClose={() => setCardOpen(false)}
          />
        </Suspense>
      ) : null}
    </div>
  )
}

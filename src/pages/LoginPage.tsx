import { Home, KeyRound, Lock, LogIn, User, UserPlus } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../auth/AuthProvider'
import { AuthGuestLayout } from '../components/auth/AuthGuestLayout'
import { AppForm, Button, FormField, PasswordInput, fieldClassName } from '../components/ui/Form'
import { FormCard, formCardBodyClassName } from '../components/ui/FormLayout'
import { isApiServerError } from '../lib/api'
import { afterAuthPath, withNext } from '../lib/auth-redirect'
import { toLatinDigits } from '../lib/datetime'

export function LoginPage() {
  const { t } = useTranslation()
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next')
  const afterAuth = afterAuthPath(next)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to={afterAuth} replace />
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    try {
      await login(toLatinDigits(username), toLatinDigits(password))
      navigate(afterAuth)
    } catch (error) {
      toast.error(
        isApiServerError(error) ? t('auth.serverUnavailable') : t('auth.loginFailed'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthGuestLayout pilgrimage>
      <FormCard
        icon={KeyRound}
        title={t('auth.loginTitle')}
        subtitle={t('auth.loginSubtitle')}
        stackAction
        action={
          <Button type="button" variant="ghost" data-page-back onClick={() => navigate('/')}>
            <Home className="size-4 text-teal-800" aria-hidden />
            {t('landing.nav.home')}
          </Button>
        }
      >
        <AppForm className={formCardBodyClassName} onSubmit={onSubmit} autoFocusFirst>
          <FormField icon={User} label={t('auth.username')} htmlFor="username">
            <input
              id="username"
              className={fieldClassName}
              value={username}
              onChange={(e) => setUsername(toLatinDigits(e.target.value))}
              placeholder={t('auth.identifier')}
              autoComplete="username"
              required
            />
          </FormField>
          <FormField icon={Lock} label={t('auth.password')} htmlFor="password">
            <PasswordInput
              id="password"
              className={fieldClassName}
              value={password}
              onChange={(e) => setPassword(toLatinDigits(e.target.value))}
              minLength={8}
              autoComplete="current-password"
              required
            />
          </FormField>
          <Link
            to="/forgot-password"
            className="flex w-fit items-center gap-2 text-sm leading-7 text-teal-800 hover:underline"
          >
            <KeyRound className="size-4" aria-hidden />
            {t('auth.forgotPasswordHint')}
          </Link>
          <Button type="submit" className="auth-submit w-full" disabled={submitting}>
            <LogIn className="size-5 rtl:rotate-180" aria-hidden />
            {t('auth.enterSystem')}
          </Button>
          <p className="auth-switch">
            {t('auth.noAccount')}{' '}
            <Link to={withNext('/register', next)}>
              <UserPlus className="size-4" aria-hidden />
              {t('auth.register')}
            </Link>
          </p>
        </AppForm>
      </FormCard>
    </AuthGuestLayout>
  )
}

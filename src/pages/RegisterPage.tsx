import { Globe, IdCard, Lock, LogIn, Mail, Phone, User, UserPlus, UserRound } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../auth/AuthProvider'
import { AuthBackButton, AuthGuestLayout } from '../components/auth/AuthGuestLayout'
import { SearchSelect } from '../components/ui/SearchSelect'
import { AppForm, Button, FormField, PasswordInput, ToggleField, fieldClassName, inputClassName } from '../components/ui/Form'
import { FormCard, formCardBodyClassName } from '../components/ui/FormLayout'
import { UniqueFieldWrap, type UniqueCheckStatus } from '../components/ui/UniqueFieldStatus'
import { usePreferredLocale } from '../hooks/usePreferredLocale'
import { isAppLanguage } from '../i18n'
import { api, getApiErrorMessage } from '../lib/api'
import { afterAuthPath, withNext } from '../lib/auth-redirect'
import { formatNumber, parseDigitString, toLatinDigits } from '../lib/datetime'
import { useGeoName } from '../lib/geo'
import {
  isLikelyEmail,
  isPhoneReady,
  preferEnglishKeyboard,
  sanitizeUsername,
  USERNAME_ENGLISH_PATTERN,
} from '../lib/identity'
import { isValidIranianNationalId, normalizePassportNumber } from '../lib/national-id'
import {
  REGISTER_OTHER_COUNTRY,
  registerLocaleFromCountryIso2,
} from '../lib/register-locale'
import { type Country, userGenders, type UserGender } from '../types/app'

type CheckStatus = UniqueCheckStatus
type IdentityKind = 'phone' | 'email' | 'passport'

function splitIdentifier(value: string) {
  const trimmed = toLatinDigits(value.trim())
  if (isLikelyEmail(trimmed)) {
    return { email: trimmed.toLowerCase(), phone: '', passport: '' }
  }
  const digits = parseDigitString(trimmed)
  if (digits.startsWith('09') && digits.length === 11) {
    return { email: '', phone: digits, passport: '' }
  }
  if (isValidIranianNationalId(digits)) {
    return { email: '', phone: '', passport: '' }
  }
  return {
    email: '',
    phone: '',
    passport: trimmed ? normalizePassportNumber(trimmed) : '',
  }
}

export function RegisterPage() {
  const { t, i18n } = useTranslation()
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const geoName = useGeoName()
  const { locale, setLocale } = usePreferredLocale()
  const [params] = useSearchParams()
  const next = params.get('next')
  const afterAuth = afterAuthPath(next)
  const nextPath = afterAuth.split(/[?#]/)[0]
  const honoraryRegister =
    nextPath === '/honorary-apply' || nextPath.startsWith('/honorary-apply/')
  const initial = useMemo(
    () => splitIdentifier(params.get('identifier') ?? ''),
    [params],
  )
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [username, setUsername] = useState(() =>
    initial.phone ? sanitizeUsername(initial.phone) : '',
  )
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState(initial.phone)
  const usernameTouched = useRef(false)
  const [passportNumber, setPassportNumber] = useState(initial.passport)
  const [email, setEmail] = useState(initial.email)
  const [gender, setGender] = useState<UserGender>(userGenders.MALE)
  const [countryId, setCountryId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [phoneStatus, setPhoneStatus] = useState<CheckStatus>('idle')
  const [emailStatus, setEmailStatus] = useState<CheckStatus>('idle')
  const [passportStatus, setPassportStatus] = useState<CheckStatus>('idle')
  const [phoneError, setPhoneError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passportError, setPassportError] = useState('')

  const phoneTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const emailTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const passportTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const phoneSeq = useRef(0)
  const emailSeq = useRef(0)
  const passportSeq = useRef(0)

  const countries = useQuery({
    queryKey: ['countries', 'lookup', 'public'],
    queryFn: async () => {
      const { data } = await api.get<Country[] | { items: Country[] }>('/countries', {
        params: { activeOnly: true },
      })
      return Array.isArray(data) ? data : data.items
    },
  })
  const iranCountryId = countries.data?.find((country) => country.iso2 === 'IR')?.id ?? ''
  const iraqCountryId = countries.data?.find((country) => country.iso2 === 'IQ')?.id ?? ''
  const localeCountryRef = useRef('')
  const countryPickedByUserRef = useRef(false)

  useEffect(() => {
    if (!countryId && iranCountryId) {
      setCountryId(iranCountryId)
    }
  }, [countryId, iranCountryId])

  useEffect(() => {
    if (!countryId || countryId === localeCountryRef.current) return
    const iso2 =
      countryId === REGISTER_OTHER_COUNTRY
        ? null
        : countryId === iranCountryId
          ? 'IR'
          : countryId === iraqCountryId
            ? 'IQ'
            : (countries.data?.find((country) => country.id === countryId)?.iso2 ?? null)
    if (countryId !== REGISTER_OTHER_COUNTRY && !iso2) return
    localeCountryRef.current = countryId
    // پیش‌فرض ایران فقط وقتی زبان فارسی است زبان را عوض می‌کند
    if (!countryPickedByUserRef.current && locale !== 'fa') return
    setLocale(registerLocaleFromCountryIso2(iso2))
  }, [countryId, countries.data, iranCountryId, iraqCountryId, locale, setLocale])

  useEffect(() => {
    return () => {
      if (phoneTimer.current) clearTimeout(phoneTimer.current)
      if (emailTimer.current) clearTimeout(emailTimer.current)
      if (passportTimer.current) clearTimeout(passportTimer.current)
    }
  }, [])

  const isIranian = countryId !== REGISTER_OTHER_COUNTRY && (!countryId || countryId === iranCountryId)
  const phoneRequired = isIranian
  const phoneDigits = parseDigitString(phone)
  const passportValue = normalizePassportNumber(passportNumber)
  const emailValue = toLatinDigits(email).trim().toLowerCase()

  async function requestIdentityCheck(kind: IdentityKind, value: string) {
    const payload =
      kind === 'phone'
        ? { phone: value }
        : kind === 'email'
          ? { email: value }
          : { passportNumber: value }
    const { data } = await api.post<{
      phoneTaken?: boolean
      emailTaken?: boolean
      passportTaken?: boolean
    }>('/auth/register/identity-check', payload)
    if (kind === 'phone') return Boolean(data.phoneTaken)
    if (kind === 'email') return Boolean(data.emailTaken)
    return Boolean(data.passportTaken)
  }

  async function runCheck(
    kind: IdentityKind,
    value: string,
    seq: number,
  ): Promise<boolean> {
    const setStatus = kind === 'phone' ? setPhoneStatus : kind === 'email' ? setEmailStatus : setPassportStatus
    const setError = kind === 'phone' ? setPhoneError : kind === 'email' ? setEmailError : setPassportError
    const seqRef = kind === 'phone' ? phoneSeq : kind === 'email' ? emailSeq : passportSeq
    const takenKey =
      kind === 'phone' ? 'users.phoneTaken' : kind === 'email' ? 'users.emailTaken' : 'users.passportTaken'
    setStatus('checking')
    setError('')
    try {
      const taken = await requestIdentityCheck(kind, value)
      if (seq !== seqRef.current) return false
      if (taken) {
        const message = t(takenKey)
        setStatus('taken')
        setError(message)
        return false
      }
      setStatus('ok')
      setError('')
      return true
    } catch (error) {
      if (seq !== seqRef.current) return false
      setStatus('idle')
      toast.error(getApiErrorMessage(error, t('common.error')))
      return false
    }
  }

  function scheduleCheck(kind: IdentityKind, value: string, immediate = false) {
    const timerRef = kind === 'phone' ? phoneTimer : kind === 'email' ? emailTimer : passportTimer
    const seqRef = kind === 'phone' ? phoneSeq : kind === 'email' ? emailSeq : passportSeq
    if (timerRef.current) clearTimeout(timerRef.current)
    const seq = ++seqRef.current
    if (immediate) {
      void runCheck(kind, value, seq)
      return
    }
    timerRef.current = setTimeout(() => {
      void runCheck(kind, value, seq)
    }, 400)
  }

  function onPhoneChange(next: string) {
    const digits = parseDigitString(next).slice(0, phoneRequired ? 11 : 15)
    setPhone(digits)
    setPhoneStatus('idle')
    setPhoneError('')
    if (!usernameTouched.current) {
      setUsername(sanitizeUsername(digits))
    }
    if (isPhoneReady(digits, isIranian)) {
      scheduleCheck('phone', digits)
    }
  }

  function onEmailChange(next: string) {
    const value = toLatinDigits(next)
    setEmail(value)
    setEmailStatus('idle')
    setEmailError('')
    if (isLikelyEmail(value)) {
      scheduleCheck('email', value.trim().toLowerCase())
    }
  }

  function onPassportChange(next: string) {
    const value = normalizePassportNumber(next).slice(0, 20)
    setPassportNumber(value)
    setPassportStatus('idle')
    setPassportError('')
    if (value.length >= 5) {
      scheduleCheck('passport', value)
    }
  }

  useEffect(() => {
    setPhoneStatus('idle')
    setPhoneError('')
    if (isPhoneReady(phoneDigits, isIranian)) {
      scheduleCheck('phone', phoneDigits)
    }
    if (isIranian) {
      if (emailTimer.current) clearTimeout(emailTimer.current)
      if (passportTimer.current) clearTimeout(passportTimer.current)
      setPassportNumber('')
      setEmail('')
      setPassportStatus('idle')
      setEmailStatus('idle')
      setPassportError('')
      setEmailError('')
    }
    // فقط با عوض شدن کشور دوباره بررسی شود
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isIranian])

  if (user) {
    return <Navigate to={afterAuth} replace />
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!USERNAME_ENGLISH_PATTERN.test(username) || username.length < 3) {
      toast.error(t('users.usernameEnglish'))
      return
    }
    if (password.length < 8) {
      notifyShortPassword(true)
      return
    }
    if (phoneRequired) {
      if (!/^09\d{9}$/.test(phoneDigits)) {
        toast.error(t('users.phoneRequired'))
        return
      }
    } else if (phoneDigits && phoneDigits.length < 8) {
      toast.error(t('users.phoneRequired'))
      return
    }
    if (!isIranian && emailValue && !isLikelyEmail(emailValue)) {
      toast.error(t('users.emailInvalid'))
      return
    }
    if (!isIranian && passportValue && passportValue.length < 5) {
      toast.error(t('users.passportRequired'))
      return
    }

    if (phoneTimer.current) clearTimeout(phoneTimer.current)
    if (emailTimer.current) clearTimeout(emailTimer.current)
    if (passportTimer.current) clearTimeout(passportTimer.current)

    const checks: Promise<boolean>[] = []
    if (isPhoneReady(phoneDigits, isIranian)) {
      checks.push(runCheck('phone', phoneDigits, ++phoneSeq.current))
    }
    if (!isIranian && emailValue && isLikelyEmail(emailValue)) {
      checks.push(runCheck('email', emailValue, ++emailSeq.current))
    }
    if (!isIranian && passportValue.length >= 5) {
      checks.push(runCheck('passport', passportValue, ++passportSeq.current))
    }
    if (checks.length) {
      const results = await Promise.all(checks)
      if (results.some((ok) => !ok)) {
        return
      }
    }

    setSubmitting(true)
    try {
      const usernameValue = username.trim()
      const passwordValue = toLatinDigits(password)
      const { data } = await api.post<{ status: string; locale: string }>('/auth/register', {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: usernameValue,
        password: passwordValue,
        gender,
        countryId: countryId || undefined,
        ...(isAppLanguage(i18n.language) ? { locale: i18n.language } : {}),
        loginUrl: `${window.location.origin}/login`,
        ...(phoneDigits ? { phone: phoneDigits } : {}),
        ...(!isIranian && passportValue ? { passportNumber: passportValue } : {}),
        ...(!isIranian && emailValue ? { email: emailValue } : {}),
      })
      if (isAppLanguage(data.locale)) {
        setLocale(data.locale)
      }
      await login(usernameValue, passwordValue)
      navigate(afterAuth)
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common.error')))
    } finally {
      setSubmitting(false)
    }
  }

  function notifyShortPassword(focusField = false, length = password.length) {
    toast.custom(
      () => (
        <div className="w-[min(100vw-2rem,22rem)] rounded-[22px] border border-white bg-white p-4 shadow-[0_16px_40px_rgba(20,40,40,0.14)]">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <Lock className="size-5" aria-hidden />
            </div>
            <div className="min-w-0 pt-0.5">
              <p className="text-sm font-semibold text-ink-900">{t('users.passwordMin')}</p>
              <p className="mt-1 text-xs leading-6 text-ink-500">
                {t('users.passwordMinHint', {
                  count: formatNumber(length, i18n.language),
                })}
              </p>
            </div>
          </div>
        </div>
      ),
      { id: 'register-password-min', duration: 5200, unstyled: true },
    )
    if (focusField) document.getElementById('password')?.focus()
  }

  return (
    <AuthGuestLayout pilgrimage wide>
      <FormCard
        icon={UserPlus}
        title={t('auth.register')}
        subtitle={t(honoraryRegister ? 'auth.registerHonorarySubtitle' : 'auth.registerSubtitle')}
        action={<AuthBackButton to={withNext('/login', next)} />}
      >
        <AppForm className={formCardBodyClassName} onSubmit={onSubmit} autoFocusFirst>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField icon={UserRound} label={t('users.firstName')} htmlFor="firstName">
                <input
                  id="firstName"
                  className={fieldClassName}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  autoComplete="given-name"
                  required
                />
              </FormField>
              <FormField icon={UserRound} label={t('users.lastName')} htmlFor="lastName">
                <input
                  id="lastName"
                  className={fieldClassName}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  autoComplete="family-name"
                  required
                />
              </FormField>
              <FormField icon={Globe} label={t('geo.country')} htmlFor="countryId">
                <SearchSelect
                  id="countryId"
                  value={countryId}
                  onChange={(value) => {
                    countryPickedByUserRef.current = true
                    setCountryId(value)
                  }}
                  placeholder={t('geo.selectCountry')}
                  options={[
                    ...(countries.data ?? []).map((country) => ({
                      value: country.id,
                      label: geoName(country),
                    })),
                    { value: REGISTER_OTHER_COUNTRY, label: t('geo.otherCountry') },
                  ]}
                />
              </FormField>
              <FormField icon={UserRound} label={t('users.gender')} htmlFor="gender">
                <ToggleField
                  id="gender"
                  checked={gender === userGenders.MALE}
                  onChange={(male) => setGender(male ? userGenders.MALE : userGenders.FEMALE)}
                  onLabel={t('userGenders.MALE')}
                  offLabel={t('userGenders.FEMALE')}
                />
              </FormField>
            </div>
            <FormField icon={Phone} label={t('users.phone')} htmlFor="phone" error={phoneError}>
              <UniqueFieldWrap
                status={phoneStatus}
                availableLabel={t('users.identityAvailable')}
                checkingLabel={t('users.identityChecking')}
              >
                <input
                  id="phone"
                  className={`${inputClassName(Boolean(phoneError))} digit-field`}
                  value={phone}
                  onChange={(e) => onPhoneChange(e.target.value)}
                  onBlur={() => {
                    if (isPhoneReady(phoneDigits, isIranian)) {
                      scheduleCheck('phone', phoneDigits, true)
                    }
                  }}
                  inputMode="tel"
                  autoComplete="tel"
                  required={phoneRequired}
                  minLength={phoneRequired ? 11 : undefined}
                  maxLength={phoneRequired ? 11 : 15}
                  aria-invalid={Boolean(phoneError)}
                />
              </UniqueFieldWrap>
            </FormField>
            {!isIranian ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  icon={IdCard}
                  label={t('users.passportNumber')}
                  htmlFor="passportNumber"
                  error={passportError}
                >
                  <UniqueFieldWrap
                    status={passportStatus}
                    availableLabel={t('users.identityAvailable')}
                    checkingLabel={t('users.identityChecking')}
                  >
                    <input
                      id="passportNumber"
                      className={`${inputClassName(Boolean(passportError))} latin-field`}
                      value={passportNumber}
                      onChange={(e) => onPassportChange(e.target.value)}
                      onBlur={() => {
                        if (passportValue.length >= 5) {
                          scheduleCheck('passport', passportValue, true)
                        }
                      }}
                      autoComplete="off"
                      minLength={5}
                      maxLength={20}
                      aria-invalid={Boolean(passportError)}
                    />
                  </UniqueFieldWrap>
                </FormField>
                <FormField icon={Mail} label={t('users.email')} htmlFor="email" error={emailError}>
                  <UniqueFieldWrap
                    status={emailStatus}
                    availableLabel={t('users.identityAvailable')}
                    checkingLabel={t('users.identityChecking')}
                  >
                    <input
                      id="email"
                      type="email"
                      className={`${inputClassName(Boolean(emailError))} latin-field`}
                      value={email}
                      onChange={(e) => onEmailChange(e.target.value)}
                      onBlur={() => {
                        if (isLikelyEmail(emailValue)) {
                          scheduleCheck('email', emailValue, true)
                        } else if (emailValue) {
                          setEmailError(t('users.emailInvalid'))
                        }
                      }}
                      autoComplete="email"
                      aria-invalid={Boolean(emailError)}
                    />
                  </UniqueFieldWrap>
                </FormField>
              </div>
            ) : null}
            <div className="grid gap-4 border-t border-teal-100 pt-4 sm:grid-cols-2">
              <FormField icon={User} label={t('users.username')} htmlFor="username">
                <input
                  id="username"
                  lang="en"
                  dir="ltr"
                  className={`${fieldClassName} latin-field`}
                  value={username}
                  onChange={(e) => {
                    usernameTouched.current = true
                    setUsername(sanitizeUsername(e.target.value))
                  }}
                  onMouseEnter={(e) => preferEnglishKeyboard(e.currentTarget)}
                  onFocus={(e) => preferEnglishKeyboard(e.currentTarget)}
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  inputMode="url"
                  required
                  minLength={3}
                  pattern="[A-Za-z0-9._-]+"
                  title={t('users.usernameEnglish')}
                />
              </FormField>
              <FormField icon={Lock} label={t('users.password')} htmlFor="password">
                <PasswordInput
                  id="password"
                  className={fieldClassName}
                  value={password}
                  onChange={(e) => setPassword(toLatinDigits(e.target.value))}
                  onBlur={(e) => {
                    const length = toLatinDigits(e.currentTarget.value).length
                    if (length > 0 && length < 8) notifyShortPassword(false, length)
                  }}
                  autoComplete="new-password"
                  aria-describedby="password-hint"
                  aria-invalid={password.length > 0 && password.length < 8}
                />
                <span id="password-hint" className="text-xs leading-5 text-ink-700">{t('users.passwordMin')}</span>
              </FormField>
            </div>
            <Button type="submit" className="auth-submit w-full" disabled={submitting}>
              <UserPlus className="size-5" aria-hidden />
              {t(honoraryRegister ? 'auth.registerHonorary' : 'auth.register')}
            </Button>
            <p className="auth-switch">
              {t('auth.hasAccount')}{' '}
              <Link to={withNext('/login', next)}>
                <LogIn className="size-4 rtl:rotate-180" aria-hidden />
                {t('auth.login')}
              </Link>
            </p>
          </AppForm>
      </FormCard>
    </AuthGuestLayout>
  )
}

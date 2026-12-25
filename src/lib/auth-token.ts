export const AUTH_TOKEN_KEY = 'eskan_token'
export const IMPERSONATE_TOKEN_KEY = 'eskan_impersonate_token'

export function getAuthToken() {
  try {
    return sessionStorage.getItem(IMPERSONATE_TOKEN_KEY) || localStorage.getItem(AUTH_TOKEN_KEY)
  } catch {
    // Browsers with storage disabled can still open the public site.
    return null
  }
}

export function isImpersonatingSession() {
  return Boolean(sessionStorage.getItem(IMPERSONATE_TOKEN_KEY))
}

export function setSessionToken(token: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token)
}

export function setImpersonateToken(token: string) {
  sessionStorage.setItem(IMPERSONATE_TOKEN_KEY, token)
}

export function clearImpersonateToken() {
  sessionStorage.removeItem(IMPERSONATE_TOKEN_KEY)
}

export function clearSessionToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
}

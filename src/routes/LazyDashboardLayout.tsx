import { lazy } from 'react'
import { loadPageTranslations } from '../i18n'
import { getAuthToken } from '../lib/auth-token'
import { isPublicSessionPath } from '../lib/public-paths'

const loadLayout = async () => {
  const [layout] = await Promise.all([import('../components/layout/DashboardLayout'), loadPageTranslations()])
  return layout
}
const loadOverview = () => import('../pages/OverviewPage')

export const DashboardLayout = lazy(() => loadLayout().then(m => ({ default: m.DashboardLayout })))
export const OverviewPage = lazy(() => loadOverview().then(m => ({ default: m.OverviewPage })))

// Fetch code alongside /auth/me; rendering and API access still require the route guards.
const path = window.location.pathname
if (getAuthToken() && (path === '/' || !isPublicSessionPath(path))) {
  void loadLayout().catch(() => {})
  if (path === '/') void loadOverview().catch(() => {})
}

import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { LoadingState } from '../components/ui/LoadingState'
import { LandingPage } from '../pages/LandingPage'
import { DashboardLayout, OverviewPage } from './LazyDashboardLayout'

export function HomePage() {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingState variant="fullscreen" />
  }

  if (!user) {
    return <LandingPage />
  }

  return (
    <DashboardLayout>
      <OverviewPage />
    </DashboardLayout>
  )
}

export function PublicSiteHomePage() {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingState variant="fullscreen" />
  }

  if (!user) {
    return <Navigate to="/" replace />
  }

  return <LandingPage />
}

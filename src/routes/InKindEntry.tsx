import { useAuth } from '../auth/AuthProvider'
import { lazy } from 'react'
import { DashboardLayout } from './LazyDashboardLayout'
import { LoadingState } from '../components/ui/LoadingState'
import { PublicInKindPage } from '../pages/landing/PublicInKindPage'
import { canAccessParticipationInKind } from './RequireMenuAccess'

const InKindPage = lazy(() => import('../pages/participations/InKindPage').then(m => ({ default: m.InKindPage })))

export function InKindEntry() {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingState variant="fullscreen" />
  }

  if (canAccessParticipationInKind(user)) {
    return (
      <DashboardLayout>
        <InKindPage />
      </DashboardLayout>
    )
  }

  return <PublicInKindPage />
}

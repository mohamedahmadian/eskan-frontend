import { useAuth } from '../auth/AuthProvider'
import { lazy } from 'react'
import { DashboardLayout } from './LazyDashboardLayout'
import { LoadingState } from '../components/ui/LoadingState'
import { PublicCampaignsPage } from '../pages/landing/PublicCampaignsPage'
import { canAccessParticipationCampaigns } from './RequireMenuAccess'

const CampaignsListPage = lazy(() => import('../pages/participations/CampaignsListPage').then(m => ({ default: m.CampaignsListPage })))

export function CampaignsEntry() {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingState variant="fullscreen" />
  }

  if (canAccessParticipationCampaigns(user)) {
    return (
      <DashboardLayout>
        <CampaignsListPage />
      </DashboardLayout>
    )
  }

  return <PublicCampaignsPage />
}

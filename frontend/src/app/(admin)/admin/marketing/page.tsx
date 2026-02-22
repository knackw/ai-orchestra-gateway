import { TrendingUp } from 'lucide-react'
import { AdminPageHeaderClient } from '@/components/admin/AdminPageHeaderClient'
import { MarketingDashboard } from '@/components/admin/marketing/MarketingDashboard'

export default function MarketingPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeaderClient
        title="Marketing Dashboard"
        description="Zentrale Übersicht über alle Marketing-Aktivitäten und -Metriken"
        helpPage="marketing-overview"
        icon={<TrendingUp className="h-6 w-6" />}
      />

      <MarketingDashboard />
    </div>
  )
}

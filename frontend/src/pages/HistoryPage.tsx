import { useNavigate } from 'react-router-dom'
import { ReportList } from '../components'
import ProfessionalLayout, { GradientBox, AnimatedIcon } from '../components/ProfessionalLayout'

export default function HistoryPage() {
  const navigate = useNavigate()

  const handleViewReport = (reportId: string) => {
    navigate(`/history/${reportId}`)
  }

  const handleCompareReports = (reportIds: string[]) => {
    const queryParams = new URLSearchParams()
    reportIds.forEach(id => queryParams.append('reports', id))
    navigate(`/compare?${queryParams.toString()}`)
  }

  return (
    <ProfessionalLayout
      title="� Search History"
      description="View all previously searched and audited websites"
      backgroundVariant="ocean"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <GradientBox className="mb-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-2 flex items-center gap-2">
            <AnimatedIcon icon="📋" size="base" />
            Your Audit History
          </h2>
          <p className="text-slate-600">
            All your previously searched and audited websites. View details, compare audits, and
            track improvements over time.
          </p>
        </GradientBox>

        <ReportList onViewReport={handleViewReport} onCompareReports={handleCompareReports} />
      </div>
    </ProfessionalLayout>
  )
}

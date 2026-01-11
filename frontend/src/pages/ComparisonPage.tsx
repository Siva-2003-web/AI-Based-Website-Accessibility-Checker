import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useReportHistoryStore } from '../store'
import { ComparisonView } from '../components'
import { useNotificationsStore } from '../store/notificationsStore'
import ProfessionalLayout, { GradientBox } from '../components/ProfessionalLayout'

export default function ComparisonPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { comparison, isLoading, error, compareReports, clearComparison } = useReportHistoryStore()
  const [hasLoaded, setHasLoaded] = useState(false)
  const { add } = useNotificationsStore()

  useEffect(() => {
    const reportIds = searchParams.getAll('reports')

    if (reportIds.length < 2) {
      // Redirect to history if not enough reports
      navigate('/history')
      return
    }

    if (!hasLoaded) {
      compareReports(reportIds)
      setHasLoaded(true)
    }

    // Cleanup on unmount
    return () => {
      clearComparison()
    }
  }, [searchParams, navigate, compareReports, clearComparison, hasLoaded])

  // Notifications on state changes
  useEffect(() => {
    if (error) add('error', 'Failed to load comparison')
  }, [error, add])

  useEffect(() => {
    if (comparison && !isLoading) add('success', 'Comparison ready')
  }, [comparison, isLoading, add])

  const handleClose = () => {
    navigate('/history')
  }

  return (
    <ProfessionalLayout
      title="🔄 Compare Reports"
      description="Side-by-side comparison of accessibility audits"
      backgroundVariant="ocean"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {isLoading && (
          <GradientBox className="text-center py-12">
            <div className="flex justify-center mb-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
            <p className="text-slate-700 font-medium">⏳ Loading comparison...</p>
          </GradientBox>
        )}

        {error && (
          <GradientBox className="bg-red-50 border border-red-200 text-center py-8">
            <p className="text-red-700 font-semibold mb-2">⚠️ Error Loading Comparison</p>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
            >
              Back to History
            </button>
          </GradientBox>
        )}

        {!isLoading && !error && comparison && (
          <ComparisonView comparison={comparison} onClose={handleClose} />
        )}

        {!isLoading && !error && !comparison && (
          <GradientBox className="text-center py-12">
            <p className="text-slate-700 mb-4">❌ No comparison data available</p>
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
            >
              Back to History
            </button>
          </GradientBox>
        )}
      </div>
    </ProfessionalLayout>
  )
}

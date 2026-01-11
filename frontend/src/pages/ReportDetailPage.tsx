import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useReportHistoryStore } from '../store'
import {
  AuditDashboard,
  ExportControls,
  PrioritizedRecommendations,
  QuickWins,
} from '../components'
import ProfessionalLayout, { GradientBox, AnimatedIcon } from '../components/ProfessionalLayout'
import { format } from 'date-fns'

export default function ReportDetailPage() {
  const { reportId } = useParams<{ reportId: string }>()
  const navigate = useNavigate()
  const { currentReport, isLoading, error, loadReport } = useReportHistoryStore()
  const [hasLoaded, setHasLoaded] = useState(false)

  useEffect(() => {
    if (reportId && !hasLoaded) {
      loadReport(reportId)
      setHasLoaded(true)
    }
  }, [reportId, loadReport, hasLoaded])

  const formatDate = (dateString: string | Date) => {
    try {
      return format(new Date(dateString), 'MMMM d, yyyy h:mm a')
    } catch {
      return String(dateString)
    }
  }

  if (isLoading) {
    return (
      <ProfessionalLayout
        title="📋 Loading Report"
        description="Please wait..."
        backgroundVariant="default"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <GradientBox className="text-center py-12">
            <div className="flex justify-center mb-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
            <p className="text-slate-700 font-medium">⏳ Loading report...</p>
          </GradientBox>
        </div>
      </ProfessionalLayout>
    )
  }

  if (error) {
    return (
      <ProfessionalLayout
        title="⚠️ Error"
        description="Unable to load report"
        backgroundVariant="default"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <GradientBox className="bg-red-50 border border-red-200 text-center py-8">
            <p className="text-red-700 font-semibold mb-2">Error Loading Report</p>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => navigate('/history')}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
            >
              Back to History
            </button>
          </GradientBox>
        </div>
      </ProfessionalLayout>
    )
  }

  if (!currentReport) {
    return (
      <ProfessionalLayout
        title="📋 Report"
        description="Report not found"
        backgroundVariant="default"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <GradientBox className="text-center py-12">
            <p className="text-slate-700 mb-4">❌ Report not found</p>
            <button
              onClick={() => navigate('/history')}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
            >
              Back to History
            </button>
          </GradientBox>
        </div>
      </ProfessionalLayout>
    )
  }

  return (
    <ProfessionalLayout
      title="📋 Report Details"
      description={`${currentReport.title} • Saved ${formatDate(currentReport.savedAt)}`}
      backgroundVariant="ocean"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Report Header */}
          <GradientBox>
            <div className="space-y-4">
              <button
                onClick={() => navigate('/history')}
                className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
              >
                ← Back to History
              </button>

              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  📌 {currentReport.title}
                </h2>
                {currentReport.description && (
                  <p className="text-slate-600 mt-2">{currentReport.description}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-slate-600 border-t border-slate-200">
                <span>📅 Saved: {formatDate(currentReport.savedAt)}</span>
                <span>•</span>
                <span>🌐 URL: {currentReport.result.url}</span>
                <span>•</span>
                <span>⭐ Score: {currentReport.result.score.overall}</span>
              </div>

              {currentReport.tags && currentReport.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {currentReport.tags.map((tag: string) => (
                    <span
                      key={tag}
                      className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </GradientBox>

          {/* Export Controls */}
          <GradientBox>
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AnimatedIcon icon="💾" size="base" />
              Export Options
            </h3>
            <ExportControls auditResult={currentReport.result} />
          </GradientBox>

          {/* Quick Wins Section - Mobile First */}
          <div className="lg:hidden">
            <GradientBox>
              <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <AnimatedIcon icon="⚡" size="base" />
                Quick Wins
              </h3>
              <QuickWins issues={currentReport.result.issues} maxItems={3} />
            </GradientBox>
          </div>

          {/* Main Dashboard */}
          <AuditDashboard result={currentReport.result} />

          {/* Prioritized Recommendations Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Wins - Desktop Sidebar */}
            <div className="hidden lg:block">
              <GradientBox>
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <AnimatedIcon icon="⚡" size="base" />
                  Quick Wins
                </h3>
                <QuickWins issues={currentReport.result.issues} />
              </GradientBox>
            </div>

            {/* Full Recommendations */}
            <div className="lg:col-span-2">
              <GradientBox>
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <AnimatedIcon icon="💡" size="base" />
                  Recommendations
                </h3>
                <PrioritizedRecommendations issues={currentReport.result.issues} maxItems={10} />
              </GradientBox>
            </div>
          </div>
        </div>
      </div>
    </ProfessionalLayout>
  )
}

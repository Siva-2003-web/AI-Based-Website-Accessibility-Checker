import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useReportHistoryStore } from '../store'
import { ReportListItem } from '../components/ReportListItem'
import SearchBar from '../components/SearchBar'
import ProfessionalLayout, { GradientBox, AnimatedIcon } from '../components/ProfessionalLayout'
import type { ReportListItem as ReportItemType } from '../services/reportService'
import { useNotificationsStore } from '../store/notificationsStore'

export default function ReportsPage() {
  const navigate = useNavigate()
  const { reports, isLoading, loadReports, deleteReport } = useReportHistoryStore()
  const { add } = useNotificationsStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedReports, setSelectedReports] = useState<string[]>([])

  // Filter only downloaded reports
  const downloadedReports = reports.filter((r: ReportItemType) => r.isDownloaded === true)

  // Filter by search query
  const filteredReports = downloadedReports.filter((report: ReportItemType) => {
    if (!searchQuery.trim()) return true
    const query = searchQuery.toLowerCase()
    return (
      report.title?.toLowerCase().includes(query) ||
      report.url.toLowerCase().includes(query) ||
      report.tags?.some((tag: string) => tag.toLowerCase().includes(query))
    )
  })

  useEffect(() => {
    loadReports({ page: 1, limit: 50, sortBy: 'savedAt', sortOrder: 'desc' })
  }, [loadReports])

  const handleViewReport = (reportId: string) => {
    navigate(`/history/${reportId}`)
  }

  const handleDeleteReport = async (reportId: string) => {
    if (confirm('Are you sure you want to delete this report?')) {
      try {
        await deleteReport(reportId)
        add('success', 'Report deleted')
        setSelectedReports(prev => prev.filter(id => id !== reportId))
      } catch {
        add('error', 'Failed to delete report')
      }
    }
  }

  const handleToggleSelect = (reportId: string) => {
    setSelectedReports(prev =>
      prev.includes(reportId) ? prev.filter(id => id !== reportId) : [...prev, reportId]
    )
  }

  const handleCompareReports = () => {
    if (selectedReports.length >= 2) {
      const queryParams = new URLSearchParams()
      selectedReports.forEach(id => queryParams.append('reports', id))
      navigate(`/compare?${queryParams.toString()}`)
    }
  }

  return (
    <ProfessionalLayout
      title="📥 Downloaded Reports"
      description="View and manage your downloaded accessibility audit reports"
      backgroundVariant="ocean"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <GradientBox className="mb-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-2 flex items-center gap-2">
            <AnimatedIcon icon="📊" size="base" />
            Your Downloaded Reports
          </h2>
          <p className="text-slate-600">
            These are reports that have been downloaded to your device. They contain full audit
            details.
          </p>
        </GradientBox>

        {/* Search and Actions */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search downloaded reports..."
          />

          {selectedReports.length >= 2 && (
            <button
              onClick={handleCompareReports}
              className="px-4 py-2 bg-gradient-to-r from-[#141E30] to-[#3F5E96] text-white rounded-lg hover:from-[#0d1520] hover:to-[#2d4a7a] transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
            >
              <span>⚖️</span>
              Compare {selectedReports.length} Reports
            </button>
          )}
        </div>

        {/* Report Count */}
        <div className="mb-4 text-sm text-slate-500">
          {filteredReports.length} downloaded report{filteredReports.length !== 1 ? 's' : ''} found
        </div>

        {/* Reports List */}
        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse bg-white/60 rounded-xl h-32 shadow-md" />
            ))}
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="text-center py-16 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No Downloaded Reports Yet</h3>
            <p className="text-slate-500 mb-6 max-w-md mx-auto">
              Run an accessibility audit and it will be automatically downloaded here. Downloaded
              reports contain full audit details.
            </p>
            <button
              onClick={() => navigate('/audit')}
              className="px-6 py-3 bg-gradient-to-r from-[#141E30] to-[#3F5E96] text-white rounded-xl hover:from-[#0d1520] hover:to-[#2d4a7a] transition-all shadow-lg hover:shadow-xl"
            >
              Start New Audit
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredReports.map((report: ReportItemType) => (
              <div key={report.id} className="relative group">
                {/* Selection checkbox */}
                <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
                  <input
                    type="checkbox"
                    checked={selectedReports.includes(report.id)}
                    onChange={() => handleToggleSelect(report.id)}
                    className="w-5 h-5 rounded-lg border-2 border-purple-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                    aria-label={`Select ${report.title || report.url} for comparison`}
                  />
                </div>

                {/* Report item with left padding for checkbox */}
                <div className="pl-10">
                  <ReportListItem
                    report={report}
                    onView={() => handleViewReport(report.id)}
                    onDelete={() => handleDeleteReport(report.id)}
                    isSelected={selectedReports.includes(report.id)}
                  />
                </div>

                {/* Downloaded badge */}
                <div className="absolute right-3 top-3">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-sm">
                    <span>✅</span>
                    Downloaded
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProfessionalLayout>
  )
}

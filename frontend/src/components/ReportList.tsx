import { useState, useEffect } from 'react'
import { useReportHistoryStore } from '../store'
import { ReportListItem } from './ReportListItem'
import SearchBar from './SearchBar'
import { useNotificationsStore } from '../store/notificationsStore'
import { SkeletonCard } from './Skeleton'
import type { ReportListItem as ReportListItemType } from '../services/reportService'

interface ReportListProps {
  onViewReport: (reportId: string) => void
  onCompareReports?: (reportIds: string[]) => void
}

export function ReportList({ onViewReport, onCompareReports }: ReportListProps) {
  const { reports, isLoading, error, pagination, loadReports, deleteReport, searchReports } =
    useReportHistoryStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedReports, setSelectedReports] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<'savedAt' | 'score' | 'url'>('savedAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const { add } = useNotificationsStore()

  useEffect(() => {
    loadReports({ page: 1, limit: 20, sortBy, sortOrder })
  }, [loadReports, sortBy, sortOrder])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (query.trim()) {
      searchReports(query)
    } else {
      loadReports({ page: 1, limit: 20, sortBy, sortOrder })
    }
  }

  const handleDelete = async (reportId: string) => {
    if (confirm('Are you sure you want to delete this report?')) {
      try {
        await deleteReport(reportId)
        add('success', 'Report deleted')
      } catch (e) {
        add('error', 'Failed to delete report')
      }
      setSelectedReports(selectedReports.filter(id => id !== reportId))
    }
  }

  const handleToggleSelect = (reportId: string) => {
    setSelectedReports(prev =>
      prev.includes(reportId) ? prev.filter(id => id !== reportId) : [...prev, reportId]
    )
  }

  const handleCompare = () => {
    if (onCompareReports && selectedReports.length >= 2) {
      onCompareReports(selectedReports)
    }
  }

  const handleLoadMore = () => {
    const totalPages = Math.ceil(pagination.total / pagination.limit)
    if (pagination && pagination.page < totalPages) {
      loadReports({
        page: pagination.page + 1,
        limit: pagination.limit,
        sortBy,
        sortOrder,
      })
    }
  }

  const handleSortChange = (newSortBy: 'savedAt' | 'score' | 'url') => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(newSortBy)
      setSortOrder('desc')
    }
  }

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <SearchBar
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search reports by title, URL, or tags..."
        />

        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={e => handleSortChange(e.target.value as 'savedAt' | 'score' | 'url')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Sort reports by"
          >
            <option value="savedAt">Sort by Date</option>
            <option value="score">Sort by Score</option>
            <option value="url">Sort by URL</option>
          </select>

          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            title={`Sort ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Compare Button */}
      {onCompareReports && selectedReports.length >= 2 && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
          <span className="text-sm text-blue-700">{selectedReports.length} reports selected</span>
          <button
            onClick={handleCompare}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Compare Selected
          </button>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">{error}</div>
      )}

      {/* Loading State */}
      {isLoading && reports.length === 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && reports.length === 0 && (
        <div className="p-6 border border-gray-200 rounded-lg text-center text-gray-600">
          <p>No reports found.</p>
          {searchQuery && (
            <button
              className="mt-3 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              onClick={() => handleSearch('')}
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {/* Report List */}
      {reports.length > 0 && (
        <div className="space-y-3" role="list">
          {reports.map((report: ReportListItemType) => (
            <div role="listitem" key={report.id}>
              <ReportListItem
                report={report}
                onView={onViewReport}
                onDelete={handleDelete}
                onCompare={onCompareReports ? handleToggleSelect : undefined}
                isSelected={selectedReports.includes(report.id)}
              />
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && Math.ceil(pagination.total / pagination.limit) > 1 && (
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-gray-600">
            Page {pagination.page} of {Math.ceil(pagination.total / pagination.limit)} (
            {pagination.total} reports)
          </div>

          {pagination.page < Math.ceil(pagination.total / pagination.limit) && (
            <button
              onClick={handleLoadMore}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? 'Loading...' : 'Load More'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

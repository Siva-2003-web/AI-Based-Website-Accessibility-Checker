import type { ReportListItem as ReportItem } from '../services/reportService'
import { format } from 'date-fns'

interface ReportListItemProps {
  report: ReportItem
  onView: (reportId: string) => void
  onDelete: (reportId: string) => void
  onCompare?: (reportId: string) => void
  isSelected?: boolean
}

export function ReportListItem({
  report,
  onView,
  onDelete,
  onCompare,
  isSelected,
}: ReportListItemProps) {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-50'
    if (score >= 70) return 'text-yellow-600 bg-yellow-50'
    return 'text-red-600 bg-red-50'
  }

  const formatDate = (dateString: string | Date): string => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy h:mm a')
    } catch {
      return String(dateString)
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (onCompare) onCompare(report.id)
    }
  }

  return (
    <div
      className={`p-4 border rounded-lg hover:shadow-md transition-shadow ${
        isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
      }`}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{report.title}</h3>

          {report.url && <p className="text-sm text-gray-600 truncate mt-1">{report.url}</p>}

          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
            <span>{formatDate(report.savedAt)}</span>
            <span>•</span>
            <span>{report.totalIssues} issues</span>
          </div>

          {report.tags && report.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {report.tags.map(tag => (
                <span
                  key={tag}
                  className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-3">
          <div className={`px-3 py-1 rounded-lg font-semibold ${getScoreColor(report.score)}`}>
            {report.score}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onView(report.id)}
              className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded border border-blue-200"
              title="View report"
            >
              View
            </button>

            {onCompare && (
              <button
                onClick={() => onCompare(report.id)}
                className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-50 rounded border border-gray-200"
                title="Compare report"
              >
                Compare
              </button>
            )}

            <button
              onClick={() => onDelete(report.id)}
              className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded border border-red-200"
              title="Delete report"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

import type { ComparisonResult } from '../services/reportService'
import { ScoreComparison } from './ScoreComparison'
import { IssueComparison } from './IssueComparison'
import { ComparisonTimeline } from './ComparisonTimeline'
import { format } from 'date-fns'

interface ComparisonViewProps {
  comparison: ComparisonResult
  onClose?: () => void
}

export function ComparisonView({ comparison, onClose }: ComparisonViewProps) {
  const { reports, comparison: comparisonMetrics, timeline } = comparison
  const { scoreChange, issueChange } = comparisonMetrics

  if (reports.length < 2) {
    return (
      <div className="p-8 text-center text-gray-500">
        At least 2 reports are required for comparison
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy')
    } catch {
      return dateString
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Report Comparison</h2>
          <p className="text-gray-600 mt-1">Comparing {reports.length} reports</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Close
          </button>
        )}
      </div>

      {/* Report Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((report, index) => (
          <div key={report.id} className="p-4 border border-gray-200 rounded-lg bg-white">
            <div className="flex items-start justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase">
                Report {index + 1}
              </span>
              <span className="text-lg font-bold text-blue-600">{report.score.overall}</span>
            </div>
            <h3 className="font-semibold text-gray-900 truncate">{report.url}</h3>
            <div className="text-xs text-gray-500 mt-2">
              {formatDate(report.timestamp.toString())}
            </div>
            <div className="text-xs text-gray-500 mt-1">{report.issues.length} issues</div>
          </div>
        ))}
      </div>

      {/* Score Comparison */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Score Changes</h3>
        <ScoreComparison scoreChange={scoreChange} />
      </div>

      {/* Issue Comparison */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Issue Analysis</h3>
        <IssueComparison issueChange={issueChange} />
      </div>

      {/* Timeline (if available) */}
      {timeline && timeline.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Score Trend Over Time</h3>
          <ComparisonTimeline timeline={timeline} />
        </div>
      )}

      {/* Summary */}
      <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="p-4 bg-white rounded border border-gray-200">
            <div className="text-2xl font-bold text-green-600">{issueChange.resolved}</div>
            <div className="text-sm text-gray-600 mt-1">Resolved Issues</div>
          </div>
          <div className="p-4 bg-white rounded border border-gray-200">
            <div className="text-2xl font-bold text-red-600">{issueChange.new}</div>
            <div className="text-sm text-gray-600 mt-1">New Issues</div>
          </div>
          <div className="p-4 bg-white rounded border border-gray-200">
            <div className="text-2xl font-bold text-yellow-600">{issueChange.persistent}</div>
            <div className="text-sm text-gray-600 mt-1">Persistent Issues</div>
          </div>
        </div>
      </div>
    </div>
  )
}

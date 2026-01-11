import type { ComparisonResult } from '../services/reportService'

interface IssueComparisonProps {
  issueChange: ComparisonResult['comparison']['issueChange']
}

export function IssueComparison({ issueChange }: IssueComparisonProps) {
  const severityOrder: Array<keyof typeof issueChange.bySeverity> = [
    'critical',
    'high',
    'medium',
    'low',
    'info',
  ]

  return (
    <div className="space-y-6">
      {/* Total Issues Change */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <span className="font-semibold text-gray-700">Total Issues</span>
        <span
          className={`text-2xl font-bold ${
            issueChange.total > 0
              ? 'text-red-600'
              : issueChange.total < 0
                ? 'text-green-600'
                : 'text-gray-600'
          }`}
        >
          {issueChange.total > 0 ? '+' : ''}
          {issueChange.total}
        </span>
      </div>

      {/* By Severity */}
      <div>
        <h4 className="font-semibold text-gray-700 mb-3">Change by Severity</h4>
        <div className="space-y-2">
          {severityOrder.map(severity => {
            const change = issueChange.bySeverity[severity]
            return (
              <div
                key={severity}
                className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-3 h-3 rounded-full ${
                      severity === 'critical'
                        ? 'bg-red-500'
                        : severity === 'high'
                          ? 'bg-orange-500'
                          : severity === 'medium'
                            ? 'bg-yellow-500'
                            : severity === 'low'
                              ? 'bg-blue-500'
                              : 'bg-gray-500'
                    }`}
                  />
                  <span className="capitalize text-gray-700">{severity}</span>
                </div>
                <span
                  className={`font-semibold ${
                    change > 0 ? 'text-red-600' : change < 0 ? 'text-green-600' : 'text-gray-600'
                  }`}
                >
                  {change > 0 ? '+' : ''}
                  {change}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* By Type */}
      <div>
        <h4 className="font-semibold text-gray-700 mb-3">Change by Type</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {Object.entries(issueChange.byType).map(([type, change]) => {
            const changeValue = change as number
            return (
              <div
                key={type}
                className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded"
              >
                <span className="text-sm text-gray-700 capitalize">
                  {type.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                <span
                  className={`font-semibold text-sm ${
                    changeValue > 0
                      ? 'text-red-600'
                      : changeValue < 0
                        ? 'text-green-600'
                        : 'text-gray-600'
                  }`}
                >
                  {changeValue > 0 ? '+' : ''}
                  {changeValue}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="text-3xl font-bold text-green-600">{issueChange.resolved}</div>
          <div className="text-sm text-gray-600 mt-1">Resolved</div>
        </div>
        <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
          <div className="text-3xl font-bold text-red-600">{issueChange.new}</div>
          <div className="text-sm text-gray-600 mt-1">New</div>
        </div>
        <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <div className="text-3xl font-bold text-yellow-600">{issueChange.persistent}</div>
          <div className="text-sm text-gray-600 mt-1">Persistent</div>
        </div>
      </div>
    </div>
  )
}

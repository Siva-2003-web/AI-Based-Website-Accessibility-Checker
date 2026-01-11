import type { AuditIssue, Severity } from '../types/audit'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

interface IssueListProps {
  issues: AuditIssue[]
  onIssueClick?: (issue: AuditIssue) => void
  className?: string
}

export default function IssueList({ issues, onIssueClick, className = '' }: IssueListProps) {
  const navigate = useNavigate()
  const [selectedSeverity, setSelectedSeverity] = useState<Severity | 'all'>('all')

  const handleIssueClick = (issue: AuditIssue) => {
    if (onIssueClick) {
      onIssueClick(issue)
    } else {
      // Navigate to detail page
      navigate(`/issue/${issue.id}`)
    }
  }

  const severityColors: Record<Severity, string> = {
    critical: 'bg-error-600 text-white',
    high: 'bg-error-500 text-white',
    medium: 'bg-warning-500 text-white',
    low: 'bg-primary-500 text-white',
    info: 'bg-slate-400 text-white',
  }

  const severityLabels: Record<Severity, string> = {
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    info: 'Info',
  }

  const filteredIssues =
    selectedSeverity === 'all'
      ? issues
      : issues.filter(issue => issue.severity === selectedSeverity)

  const severityCounts = issues.reduce(
    (acc, issue) => {
      acc[issue.severity] = (acc[issue.severity] || 0) + 1
      return acc
    },
    {} as Record<Severity, number>
  )

  const getWCAGBadgeColor = (level: string) => {
    switch (level) {
      case 'A':
        return 'bg-blue-100 text-blue-800'
      case 'AA':
        return 'bg-green-100 text-green-800'
      case 'AAA':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-slate-100 text-slate-800'
    }
  }

  return (
    <div className={className}>
      {/* Filter Buttons */}
      <div className="mb-7 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedSeverity('all')}
          className={`px-4 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 shadow-sm hover:shadow-md ${
            selectedSeverity === 'all'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white scale-105'
              : 'bg-gradient-to-r from-slate-200 to-slate-300 text-slate-700 hover:from-slate-300 hover:to-slate-400'
          }`}
          aria-pressed={selectedSeverity === 'all'}
        >
          All ({issues.length})
        </button>
        {(Object.keys(severityLabels) as Severity[]).map(severity => (
          <button
            key={severity}
            type="button"
            onClick={() => setSelectedSeverity(severity)}
            className={`px-4 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 shadow-sm hover:shadow-md ${
              selectedSeverity === severity
                ? `${severityColors[severity]} scale-105`
                : `bg-gradient-to-r from-slate-200 to-slate-300 text-slate-700 hover:from-slate-300 hover:to-slate-400`
            }`}
            aria-pressed={selectedSeverity === severity}
            aria-label={`Filter by ${severityLabels[severity]} severity`}
          >
            {severityLabels[severity]} ({severityCounts[severity] || 0})
          </button>
        ))}
      </div>

      {/* Issues List */}
      <div className="space-y-4">
        {filteredIssues.length === 0 ? (
          <div className="relative overflow-hidden text-center py-16 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border-2 border-slate-300 shadow-sm">
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
            <div className="relative z-10">
              <p className="text-slate-700 font-medium text-lg">
                No issues found for the selected filter.
              </p>
            </div>
          </div>
        ) : (
          filteredIssues.map(issue => (
            <div
              key={issue.id}
              onClick={() => handleIssueClick(issue)}
              className={`relative overflow-hidden bg-gradient-to-br from-white to-slate-50 border-2 border-slate-200 rounded-xl p-4 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer shadow-sm`}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleIssueClick(issue)
                }
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-slate-100/20 pointer-events-none" />
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm ${severityColors[issue.severity]}`}
                      >
                        {severityLabels[issue.severity]}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm ${getWCAGBadgeColor(issue.wcagLevel)}`}
                      >
                        WCAG {issue.wcagLevel}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-slate-100 to-blue-100 text-[#141E30] shadow-sm border border-[#3F5E96]/30">
                        {issue.type}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-slate-900 mb-1">{issue.title}</h4>
                    <p className="text-sm text-slate-700 mb-2 font-medium">{issue.description}</p>
                    {issue.element && (
                      <p className="text-xs text-slate-600 font-mono bg-gradient-to-r from-slate-100 to-slate-200 px-3 py-1.5 rounded-lg inline-block border border-slate-300 font-bold shadow-sm">
                        {issue.element}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

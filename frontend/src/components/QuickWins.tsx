import { Link } from 'react-router-dom'
import type { AuditIssue, Severity, IssueType } from '../types/audit'

interface QuickWinsProps {
  issues: AuditIssue[]
  className?: string
  maxItems?: number
}

// Issues that are typically quick to fix
const quickFixTypes: IssueType[] = ['alt-text', 'contrast']

export default function QuickWins({ issues, className = '', maxItems = 5 }: QuickWinsProps) {
  // Filter for quick wins (easy fixes with high impact)
  const quickWinIssues = issues.filter(issue => {
    const isQuickType = quickFixTypes.includes(issue.type)
    const isHighSeverity = ['critical', 'high', 'medium'].includes(issue.severity)
    return isQuickType && isHighSeverity
  })

  const displayedIssues = quickWinIssues.slice(0, maxItems)

  const severityColors: Record<Severity, string> = {
    critical: 'border-l-red-500',
    high: 'border-l-orange-500',
    medium: 'border-l-yellow-500',
    low: 'border-l-blue-500',
    info: 'border-l-slate-400',
  }

  const typeIcons: Record<IssueType, string> = {
    contrast: '🎨',
    'alt-text': '🖼️',
    aria: '🏷️',
    keyboard: '⌨️',
    semantic: '📐',
    structure: '🏗️',
    other: '📋',
  }

  if (quickWinIssues.length === 0) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 border-2 border-green-300 rounded-2xl p-6 text-center shadow-md ${className}`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-white/10 pointer-events-none" />
        <div className="relative z-10">
          <div className="text-5xl mb-3 animate-bounce">🎉</div>
          <h3 className="font-bold text-green-800 text-lg">Great job!</h3>
          <p className="text-sm text-green-700 font-medium mt-2">
            No quick wins needed - you&apos;ve addressed the easy fixes.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-6 shadow-md ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-white/10 pointer-events-none" />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-amber-900 flex items-center gap-2 text-lg">
            <span className="text-2xl animate-pulse">⚡</span>
            <span>Quick Wins</span>
          </h3>
          <p className="text-sm text-amber-800 font-bold bg-white/60 px-3 py-1 rounded-full border border-amber-300">
            {quickWinIssues.length} easy fixes
          </p>
        </div>
        <div className="hidden sm:inline-block text-xs bg-white/70 text-amber-800 px-3 py-1.5 rounded-full font-bold border border-amber-300 shadow-sm">
          ⏱️ ~5 min each
        </div>
      </div>

      <ul className="space-y-2">
        {displayedIssues.map(issue => (
          <li key={issue.id}>
            <Link
              to={`/issue/${issue.id}`}
              className={`block bg-white/70 hover:bg-white rounded-xl p-3 border-l-4 ${severityColors[issue.severity]} hover:shadow-lg transition-all duration-200 touch-manipulation font-medium hover:-translate-y-0.5`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0" aria-hidden="true">
                  {typeIcons[issue.type]}
                </span>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-900 text-sm line-clamp-1">{issue.title}</h4>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                    {issue.element || issue.description}
                  </p>
                </div>
                <svg
                  className="w-4 h-4 text-slate-400 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {quickWinIssues.length > maxItems && (
        <Link
          to="/results?difficulty=easy"
          className="mt-4 block text-center text-sm font-medium text-amber-700 hover:text-amber-800 touch-manipulation"
        >
          +{quickWinIssues.length - maxItems} more quick wins →
        </Link>
      )}
    </div>
  )
}

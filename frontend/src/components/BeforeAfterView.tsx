import type { AuditIssue } from '../types/audit'

interface BeforeAfterViewProps {
  issue: AuditIssue
  className?: string
}

export default function BeforeAfterView({ issue, className = '' }: BeforeAfterViewProps) {
  if (!issue.codeSnippet) {
    return (
      <div className={`text-center py-8 text-slate-500 ${className}`}>
        No code comparison available for this issue.
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="relative overflow-hidden bg-gradient-to-br from-red-50 to-rose-100 border-2 border-red-200 rounded-2xl shadow-lg">
        <div className="bg-gradient-to-r from-red-500 to-rose-500 border-b border-red-300 px-4 py-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            ❌ Before (Current Code)
          </h3>
        </div>
        <div className="p-4">
          <pre className="bg-gradient-to-br from-slate-900 to-slate-800 text-slate-100 p-4 rounded-xl overflow-x-auto text-sm shadow-inner border border-slate-700">
            <code>{issue.codeSnippet.before}</code>
          </pre>
          {issue.element && (
            <p className="mt-3 text-xs text-slate-600 bg-white/50 rounded-lg px-3 py-2">
              <span className="font-bold">🎯 Element:</span>{' '}
              <code className="bg-red-100 px-2 py-1 rounded text-red-700">{issue.element}</code>
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-center">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-full font-bold shadow-lg flex items-center gap-2">
          ⬇️ Transform ⬇️
        </div>
      </div>

      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-green-100 border-2 border-emerald-200 rounded-2xl shadow-lg">
        <div className="bg-gradient-to-r from-emerald-500 to-green-500 border-b border-emerald-300 px-4 py-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            ✅ After (Recommended Fix)
          </h3>
        </div>
        <div className="p-4">
          <pre className="bg-gradient-to-br from-emerald-50 to-green-50 border-2 border-emerald-300 text-slate-900 p-4 rounded-xl overflow-x-auto text-sm shadow-inner">
            <code>{issue.codeSnippet.after}</code>
          </pre>
          <div className="mt-3 p-4 bg-gradient-to-r from-emerald-100 to-green-100 rounded-xl border border-emerald-200">
            <p className="text-sm text-emerald-800 font-bold mb-1 flex items-center gap-2">
              💡 Improvements:
            </p>
            <p className="text-sm text-emerald-700">{issue.recommendation}</p>
          </div>
        </div>
      </div>

      {issue.wcagCriteria && (
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl p-4 shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
          <p className="text-sm text-white font-medium relative z-10 flex items-center gap-2">
            <span className="text-lg">📋</span>
            <span className="font-bold">WCAG Criteria:</span> {issue.wcagCriteria}
            <span className="bg-white/20 px-2 py-1 rounded-full text-xs font-bold">
              Level {issue.wcagLevel}
            </span>
          </p>
        </div>
      )}
    </div>
  )
}

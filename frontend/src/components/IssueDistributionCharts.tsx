import type { AuditResult } from '../types/audit'
import PieChart from './Charts/PieChart'
import BarChart from './Charts/BarChart'

interface IssueDistributionChartsProps {
  result: AuditResult
  className?: string
}

export default function IssueDistributionCharts({
  result,
  className = '',
}: IssueDistributionChartsProps) {
  // Safety check for undefined result
  if (!result) {
    return null
  }

  // Severity distribution data
  const severityColors: Record<string, string> = {
    critical: '#dc2626', // error-600
    high: '#ef4444', // error-500
    medium: '#f59e0b', // warning-500
    low: '#0ea5e9', // primary-500
    info: '#64748b', // slate-500
  }

  const severityLabels: Record<string, string> = {
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    info: 'Info',
  }

  const severityData = Object.entries(result.issuesBySeverity || {})
    .filter(([_, count]) => count > 0)
    .map(([severity, count]) => ({
      label: severityLabels[severity] || severity,
      value: count,
      color: severityColors[severity] || '#64748b',
    }))

  // Issue type distribution data
  const typeColors: Record<string, string> = {
    contrast: '#f59e0b', // warning
    aria: '#0ea5e9', // primary
    keyboard: '#22c55e', // success
    semantic: '#8b5cf6', // purple
    'alt-text': '#ec4899', // pink
    structure: '#64748b', // slate
    other: '#94a3b8', // slate-400
  }

  const typeLabels: Record<string, string> = {
    contrast: 'Color Contrast',
    aria: 'ARIA Attributes',
    keyboard: 'Keyboard Navigation',
    semantic: 'Semantic HTML',
    'alt-text': 'Alt Text',
    structure: 'Structure',
    other: 'Other',
  }

  const typeData = Object.entries(result.issuesByType || {})
    .filter(([_, count]) => count > 0)
    .map(([type, count]) => ({
      label: typeLabels[type] || type,
      value: count,
      color: typeColors[type] || '#94a3b8',
    }))

  return (
    <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 ${className}`}>
      {/* Severity Distribution */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Issues by Severity</h3>
        {severityData.length > 0 ? (
          <PieChart data={severityData} size={200} />
        ) : (
          <div className="text-center py-12 text-slate-500">No issues found</div>
        )}
      </div>

      {/* Issue Type Distribution */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Issues by Type</h3>
        {typeData.length > 0 ? (
          <PieChart data={typeData} size={200} />
        ) : (
          <div className="text-center py-12 text-slate-500">No issues found</div>
        )}
      </div>

      {/* Bar Chart - Severity */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <BarChart
          data={severityData.map(item => ({
            label: item.label,
            value: item.value,
            color: item.color,
          }))}
          title="Severity Distribution"
          showValues={true}
        />
      </div>

      {/* Bar Chart - Type */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <BarChart
          data={typeData.map(item => ({
            label: item.label,
            value: item.value,
            color: item.color,
          }))}
          title="Issue Type Distribution"
          showValues={true}
        />
      </div>
    </div>
  )
}

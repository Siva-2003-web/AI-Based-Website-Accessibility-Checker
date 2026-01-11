import type { Severity, IssueType, WCAGLevel } from '../types/audit'

interface FilterControlsProps {
  selectedSeverity: Severity | 'all'
  selectedType: IssueType | 'all'
  selectedWCAG: WCAGLevel | 'all'
  onSeverityChange: (severity: Severity | 'all') => void
  onTypeChange: (type: IssueType | 'all') => void
  onWCAGChange: (wcag: WCAGLevel | 'all') => void
  issueCounts: {
    total: number
    bySeverity: Record<Severity, number>
    byType: Record<IssueType, number>
  }
  className?: string
}

const severityOptions: Array<{ value: Severity; label: string; color: string }> = [
  { value: 'critical', label: 'Critical', color: 'bg-error-600' },
  { value: 'high', label: 'High', color: 'bg-error-500' },
  { value: 'medium', label: 'Medium', color: 'bg-warning-500' },
  { value: 'low', label: 'Low', color: 'bg-primary-500' },
  { value: 'info', label: 'Info', color: 'bg-slate-400' },
]

const typeOptions: Array<{ value: IssueType; label: string }> = [
  { value: 'contrast', label: 'Color Contrast' },
  { value: 'aria', label: 'ARIA' },
  { value: 'keyboard', label: 'Keyboard' },
  { value: 'semantic', label: 'Semantic HTML' },
  { value: 'alt-text', label: 'Alt Text' },
  { value: 'structure', label: 'Structure' },
  { value: 'other', label: 'Other' },
]

const wcagOptions: Array<{ value: WCAGLevel; label: string }> = [
  { value: 'A', label: 'Level A' },
  { value: 'AA', label: 'Level AA' },
  { value: 'AAA', label: 'Level AAA' },
]

export default function FilterControls({
  selectedSeverity,
  selectedType,
  selectedWCAG,
  onSeverityChange,
  onTypeChange,
  onWCAGChange,
  issueCounts,
  className = '',
}: FilterControlsProps) {
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Severity Filter */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-4 border-2 border-orange-200">
        <label className="block text-sm font-bold text-orange-800 mb-3 flex items-center gap-2">
          <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white w-7 h-7 rounded-lg flex items-center justify-center text-sm">
            ⚠️
          </span>
          Filter by Severity
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSeverityChange('all')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
              selectedSeverity === 'all'
                ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg scale-105'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 hover:scale-105'
            }`}
            aria-pressed={selectedSeverity === 'all'}
          >
            All ({issueCounts.total})
          </button>
          {severityOptions.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => onSeverityChange(option.value)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
                selectedSeverity === option.value
                  ? `${option.color} text-white shadow-lg scale-105`
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 hover:scale-105'
              }`}
              aria-pressed={selectedSeverity === option.value}
            >
              {option.label} ({issueCounts.bySeverity[option.value] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Type Filter */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 border-2 border-blue-200">
        <label className="block text-sm font-bold text-blue-800 mb-3 flex items-center gap-2">
          <span className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white w-7 h-7 rounded-lg flex items-center justify-center text-sm">
            🎯
          </span>
          Filter by Issue Type
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onTypeChange('all')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
              selectedType === 'all'
                ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg scale-105'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 hover:scale-105'
            }`}
            aria-pressed={selectedType === 'all'}
          >
            All Types
          </button>
          {typeOptions.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => onTypeChange(option.value)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
                selectedType === option.value
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg scale-105'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 hover:scale-105'
              }`}
              aria-pressed={selectedType === option.value}
            >
              {option.label} ({issueCounts.byType[option.value] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* WCAG Level Filter */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-4 border-2 border-[#3F5E96]/30">
        <label className="block text-sm font-bold text-[#141E30] mb-3 flex items-center gap-2">
          <span className="bg-gradient-to-r from-[#141E30] to-[#3F5E96] text-white w-7 h-7 rounded-lg flex items-center justify-center text-sm">
            ♥️
          </span>
          Filter by WCAG Level
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onWCAGChange('all')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
              selectedWCAG === 'all'
                ? 'bg-gradient-to-r from-[#141E30] to-[#3F5E96] text-white shadow-lg scale-105'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 hover:scale-105'
            }`}
            aria-pressed={selectedWCAG === 'all'}
          >
            All Levels
          </button>
          {wcagOptions.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => onWCAGChange(option.value)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
                selectedWCAG === option.value
                  ? 'bg-gradient-to-r from-[#141E30] to-[#3F5E96] text-white shadow-lg scale-105'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 hover:scale-105'
              }`}
              aria-pressed={selectedWCAG === option.value}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

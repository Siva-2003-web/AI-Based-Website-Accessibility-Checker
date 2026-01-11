import type { ChangeEvent } from 'react'

export type AuditDepth = 'basic' | 'standard' | 'comprehensive'
export type StandardsLevel = 'wcag2aa' | 'wcag2aaa' | 'wcag21aa' | 'wcag21aaa'

interface OptionsSelectorProps {
  auditDepth: AuditDepth
  standardsLevel: StandardsLevel
  onAuditDepthChange: (depth: AuditDepth) => void
  onStandardsLevelChange: (level: StandardsLevel) => void
  className?: string
}

const auditDepthOptions: { value: AuditDepth; label: string; description: string }[] = [
  {
    value: 'basic',
    label: 'Basic',
    description: 'Quick scan - checks essential accessibility issues',
  },
  {
    value: 'standard',
    label: 'Standard',
    description: 'Comprehensive check - recommended for most websites',
  },
  {
    value: 'comprehensive',
    label: 'Comprehensive',
    description: 'Deep analysis - includes AI-powered semantic checks',
  },
]

const standardsLevelOptions: { value: StandardsLevel; label: string; description: string }[] = [
  {
    value: 'wcag2aa',
    label: 'WCAG 2.0 Level AA',
    description: 'Minimum standard for most websites',
  },
  {
    value: 'wcag2aaa',
    label: 'WCAG 2.0 Level AAA',
    description: 'Highest WCAG 2.0 compliance level',
  },
  {
    value: 'wcag21aa',
    label: 'WCAG 2.1 Level AA',
    description: 'Latest standard, includes mobile accessibility',
  },
  {
    value: 'wcag21aaa',
    label: 'WCAG 2.1 Level AAA',
    description: 'Highest compliance with latest standards',
  },
]

export default function OptionsSelector({
  auditDepth,
  standardsLevel,
  onAuditDepthChange,
  onStandardsLevelChange,
  className = '',
}: OptionsSelectorProps) {
  const handleAuditDepthChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onAuditDepthChange(e.target.value as AuditDepth)
  }

  const handleStandardsLevelChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onStandardsLevelChange(e.target.value as StandardsLevel)
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Audit Depth Selector */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-5 border-2 border-blue-200 shadow-md">
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-200/50 to-transparent rounded-full blur-2xl" />
        <label
          htmlFor="audit-depth"
          className="relative z-10 block text-sm font-bold text-blue-800 mb-3 flex items-center gap-2"
        >
          <span className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white w-8 h-8 rounded-xl flex items-center justify-center text-lg shadow-md">
            🔍
          </span>
          Audit Depth
        </label>
        <select
          id="audit-depth"
          value={auditDepth}
          onChange={handleAuditDepthChange}
          className="relative z-10 block w-full px-4 py-3 border-2 border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white font-medium text-slate-700 shadow-sm"
          aria-describedby="audit-depth-description"
        >
          {auditDepthOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <p
          id="audit-depth-description"
          className="relative z-10 mt-3 text-sm text-blue-700 bg-white/50 rounded-lg px-3 py-2"
        >
          💡 {auditDepthOptions.find(opt => opt.value === auditDepth)?.description}
        </p>
      </div>

      {/* Standards Level Selector */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-5 border-2 border-[#3F5E96]/30 shadow-md">
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-[#3F5E96]/20 to-transparent rounded-full blur-2xl" />
        <label
          htmlFor="standards-level"
          className="relative z-10 block text-sm font-bold text-purple-800 mb-3 flex items-center gap-2"
        >
          <span className="bg-gradient-to-r from-[#141E30] to-[#3F5E96] text-white w-8 h-8 rounded-xl flex items-center justify-center text-lg shadow-md">
            ♥️
          </span>
          Standards Level
        </label>
        <select
          id="standards-level"
          value={standardsLevel}
          onChange={handleStandardsLevelChange}
          className="relative z-10 block w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white font-medium text-slate-700 shadow-sm"
          aria-describedby="standards-level-description"
        >
          {standardsLevelOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <p
          id="standards-level-description"
          className="relative z-10 mt-3 text-sm text-purple-700 bg-white/50 rounded-lg px-3 py-2"
        >
          💡 {standardsLevelOptions.find(opt => opt.value === standardsLevel)?.description}
        </p>
      </div>
    </div>
  )
}

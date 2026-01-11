import type { AuditIssue, IssueType, Severity } from '../types/audit'
import { useState } from 'react'
import { Link } from 'react-router-dom'

// Difficulty and Impact types
export type DifficultyLevel = 'easy' | 'moderate' | 'complex'
export type ImpactLevel = 'high' | 'medium' | 'low'

interface RecommendationCardProps {
  issue: AuditIssue
  className?: string
  priority?: number
  showGuideLink?: boolean
}

// Estimate difficulty based on issue type
const getDifficulty = (type: IssueType): DifficultyLevel => {
  const difficultyMap: Record<IssueType, DifficultyLevel> = {
    'alt-text': 'easy',
    contrast: 'easy',
    aria: 'moderate',
    semantic: 'moderate',
    keyboard: 'complex',
    structure: 'complex',
    other: 'moderate',
  }
  return difficultyMap[type] ?? 'moderate'
}

// Estimate impact based on type and severity
const getImpact = (type: IssueType, severity: Severity): ImpactLevel => {
  if (severity === 'critical' || severity === 'high') return 'high'
  if (type === 'contrast' || type === 'alt-text' || type === 'keyboard') return 'high'
  if (type === 'aria' || type === 'semantic') return 'medium'
  return 'low'
}

// Estimate time to fix
const getEstimatedTime = (difficulty: DifficultyLevel): string => {
  const times: Record<DifficultyLevel, string> = {
    easy: '5-15 min',
    moderate: '15-45 min',
    complex: '1-3 hours',
  }
  return times[difficulty]
}

export default function RecommendationCard({
  issue,
  className = '',
  priority,
  showGuideLink = true,
}: RecommendationCardProps) {
  const [showCodeSnippet, setShowCodeSnippet] = useState(false)

  // Safe defaults in case issue data is incomplete
  const type = issue.type || 'other'
  const severity = issue.severity || 'medium'

  const difficulty = getDifficulty(type as IssueType)
  const impact = getImpact(type as IssueType, severity as Severity)
  const estimatedTime = getEstimatedTime(difficulty)

  const severityColors: Record<Severity, string> = {
    critical: 'bg-red-600 text-white',
    high: 'bg-orange-500 text-white',
    medium: 'bg-yellow-500 text-white',
    low: 'bg-blue-500 text-white',
    info: 'bg-slate-400 text-white',
  }

  const difficultyConfig: Record<DifficultyLevel, { label: string; color: string; icon: string }> =
    {
      easy: {
        label: 'Easy Fix',
        color: 'bg-green-100 text-green-700 border-green-200',
        icon: '⚡',
      },
      moderate: {
        label: 'Moderate',
        color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        icon: '🔧',
      },
      complex: {
        label: 'Complex',
        color: 'bg-red-100 text-red-700 border-red-200',
        icon: '🔨',
      },
    }

  const impactConfig: Record<ImpactLevel, { label: string; color: string; icon: string }> = {
    high: {
      label: 'High Impact',
      color: 'bg-purple-100 text-purple-700 border-purple-200',
      icon: '🎯',
    },
    medium: {
      label: 'Medium Impact',
      color: 'bg-blue-100 text-blue-700 border-blue-200',
      icon: '📊',
    },
    low: {
      label: 'Low Impact',
      color: 'bg-slate-100 text-slate-700 border-slate-200',
      icon: '📌',
    },
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-white to-slate-50 border-2 border-slate-200 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${className}`}
    >
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-slate-100/20 pointer-events-none" />

      {/* Priority Badge Header (if provided) */}
      {priority !== undefined && priority <= 3 && (
        <div className="relative z-20 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-white px-4 py-3 text-sm font-bold flex items-center gap-2 shadow-md">
          <span className="text-lg animate-pulse">🔥</span>
          <span>Priority #{priority} - Fix this first!</span>
        </div>
      )}

      <div className="relative z-10 p-4 sm:p-6">
        {/* Header with Severity */}
        <div className="mb-5">
          <div className="flex flex-wrap items-start gap-3 mb-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm ${severityColors[issue.severity || 'medium']}`}
            >
              {(issue.severity || 'medium').toUpperCase()}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight flex-1">
              {issue.title}
            </h3>
          </div>
          <p className="text-sm text-slate-700 mb-4 font-medium">{issue.description}</p>

          {/* Badges Row */}
          <div className="flex flex-wrap gap-2 mb-3">
            {/* Difficulty Badge */}
            <span
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${difficultyConfig[difficulty]?.color || 'bg-slate-100 text-slate-700 border-slate-200'}`}
            >
              <span aria-hidden="true">{difficultyConfig[difficulty]?.icon || '🔧'}</span>
              <span className="hidden sm:inline">
                {difficultyConfig[difficulty]?.label || 'Unknown'}
              </span>
              <span className="sm:hidden capitalize">{difficulty}</span>
            </span>

            {/* Impact Badge */}
            <span
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${impactConfig[impact]?.color || 'bg-slate-100 text-slate-700 border-slate-200'}`}
            >
              <span aria-hidden="true">{impactConfig[impact]?.icon || '📊'}</span>
              <span className="hidden sm:inline">{impactConfig[impact]?.label || 'Unknown'}</span>
              <span className="sm:hidden capitalize">{impact}</span>
            </span>

            {/* Time Estimate Badge */}
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
              ⏱️ {estimatedTime}
            </span>
          </div>

          {/* WCAG and Type */}
          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
              WCAG {issue.wcagLevel}: {issue.wcagCriteria}
            </span>
            <span className="px-2 py-1 rounded text-xs font-medium bg-slate-100 text-slate-700 capitalize">
              {issue.type.replace('-', ' ')}
            </span>
          </div>
        </div>

        {/* Recommendation */}
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
            <span>💡</span> Recommendation
          </h4>
          <p className="text-sm text-slate-700 bg-gradient-to-r from-primary-50 to-blue-50 p-3 sm:p-4 rounded-lg border border-primary-100">
            {issue.recommendation}
          </p>
        </div>

        {/* Implementation Guide Link */}
        {showGuideLink && (
          <Link
            to={`/issue/${issue.id}#guide`}
            className="mb-4 flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium touch-manipulation no-underline"
          >
            <span>📋</span>
            <span>View full implementation guide</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        )}

        {issue.codeSnippet && (
          <div className="mb-4">
            <button
              type="button"
              onClick={() => setShowCodeSnippet(!showCodeSnippet)}
              className="flex items-center justify-between w-full text-left text-sm font-medium text-primary-600 hover:text-primary-700 mb-2 py-2 touch-manipulation"
              aria-expanded={showCodeSnippet}
              aria-controls={`code-snippet-${issue.id}`}
            >
              <span className="flex items-center gap-2">
                <span>🔍</span> View Code Example
              </span>
              <svg
                className={`w-5 h-5 transform transition-transform ${showCodeSnippet ? 'rotate-180' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {showCodeSnippet && (
              <div id={`code-snippet-${issue.id}`} className="space-y-4">
                {issue.codeSnippet.before && (
                  <div>
                    <p className="text-xs font-medium text-slate-600 mb-2">
                      ❌ Before (Inaccessible):
                    </p>
                    <pre className="bg-slate-900 text-slate-100 p-3 sm:p-4 rounded-lg overflow-x-auto text-xs sm:text-sm">
                      <code>{issue.codeSnippet.before}</code>
                    </pre>
                  </div>
                )}
                {issue.codeSnippet.after && (
                  <div>
                    <p className="text-xs font-medium text-slate-600 mb-2">
                      ✅ After (Accessible):
                    </p>
                    <pre className="bg-green-50 border-2 border-green-200 text-slate-900 p-3 sm:p-4 rounded-lg overflow-x-auto text-xs sm:text-sm">
                      <code>{issue.codeSnippet.after}</code>
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {issue.resources && issue.resources.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
              <span>📚</span> Resources
            </h4>
            <ul className="space-y-2">
              {issue.resources.map((resource, index) => (
                <li key={index}>
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 hover:underline touch-manipulation"
                  >
                    {resource.title}
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {issue.selector && (
          <div className="mt-4 pt-4 border-t border-slate-200">
            <p className="text-xs text-slate-500 break-all">
              <span className="font-medium">Selector:</span>{' '}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                {issue.selector}
              </code>
              {issue.line && (
                <>
                  {' '}
                  <span className="font-medium ml-2">Line:</span>{' '}
                  <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                    {issue.line}
                  </code>
                </>
              )}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap gap-2">
          <Link
            to={`/issue/${issue.id}`}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors touch-manipulation no-underline"
          >
            View Details
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  )
}

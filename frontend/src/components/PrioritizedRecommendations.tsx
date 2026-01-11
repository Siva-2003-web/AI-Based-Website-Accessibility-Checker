import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { AuditIssue, Severity, IssueType } from '../types/audit'

// Difficulty levels for fixes
export type DifficultyLevel = 'easy' | 'moderate' | 'complex'

// Impact levels
export type ImpactLevel = 'high' | 'medium' | 'low'

// Extended issue with priority metadata
export interface PrioritizedIssue extends AuditIssue {
  priority: number
  difficulty: DifficultyLevel
  impact: ImpactLevel
  estimatedTime: string
  affectedUsers: string
}

interface PrioritizedRecommendationsProps {
  issues: AuditIssue[]
  className?: string
  maxItems?: number
}

// Calculate priority score and metadata for issues
const prioritizeIssue = (issue: AuditIssue): PrioritizedIssue => {
  // Severity weights
  const severityScore: Record<Severity, number> = {
    critical: 100,
    high: 80,
    medium: 50,
    low: 25,
    info: 10,
  }

  // WCAG level weights
  const wcagScore: Record<string, number> = {
    A: 30,
    AA: 20,
    AAA: 10,
  }

  // Type-based difficulty estimation
  const typeDifficulty: Record<IssueType, DifficultyLevel> = {
    'alt-text': 'easy',
    contrast: 'easy',
    aria: 'moderate',
    semantic: 'moderate',
    keyboard: 'complex',
    structure: 'complex',
    other: 'moderate',
  }

  // Type-based impact estimation
  const typeImpact: Record<IssueType, ImpactLevel> = {
    contrast: 'high',
    'alt-text': 'high',
    aria: 'high',
    keyboard: 'high',
    semantic: 'medium',
    structure: 'medium',
    other: 'low',
  }

  // Time estimates based on difficulty
  const timeEstimates: Record<DifficultyLevel, string> = {
    easy: '5-15 min',
    moderate: '15-45 min',
    complex: '1-3 hours',
  }

  // Affected user groups based on issue type
  const affectedUsersMap: Record<IssueType, string> = {
    contrast: 'Users with visual impairments, color blindness',
    'alt-text': 'Screen reader users, search engines',
    aria: 'Assistive technology users',
    keyboard: 'Keyboard-only users, motor impairments',
    semantic: 'Screen reader users, cognitive disabilities',
    structure: 'All users, especially assistive tech users',
    other: 'Various user groups',
  }

  const priority = severityScore[issue.severity] + (wcagScore[issue.wcagLevel] || 0)

  const difficulty = typeDifficulty[issue.type] ?? 'moderate'
  const impact = typeImpact[issue.type] ?? 'low'

  return {
    ...issue,
    priority,
    difficulty,
    impact,
    estimatedTime: timeEstimates[difficulty],
    affectedUsers: affectedUsersMap[issue.type] || 'Various user groups',
  }
}

export default function PrioritizedRecommendations({
  issues,
  className = '',
  maxItems = 10,
}: PrioritizedRecommendationsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [filterDifficulty, setFilterDifficulty] = useState<DifficultyLevel | 'all'>('all')
  const [sortBy, setSortBy] = useState<'priority' | 'difficulty' | 'impact'>('priority')

  // Prioritize all issues
  const prioritizedIssues = issues.map(prioritizeIssue)

  // Filter by difficulty
  const filteredIssues =
    filterDifficulty === 'all'
      ? prioritizedIssues
      : prioritizedIssues.filter(i => i.difficulty === filterDifficulty)

  // Sort issues
  const sortedIssues = [...filteredIssues].sort((a, b) => {
    if (sortBy === 'priority') return b.priority - a.priority
    if (sortBy === 'difficulty') {
      const diffOrder = { easy: 0, moderate: 1, complex: 2 }
      return diffOrder[a.difficulty] - diffOrder[b.difficulty]
    }
    if (sortBy === 'impact') {
      const impactOrder = { high: 0, medium: 1, low: 2 }
      return impactOrder[a.impact] - impactOrder[b.impact]
    }
    return 0
  })

  const displayedIssues = sortedIssues.slice(0, maxItems)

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

  // Count issues by difficulty
  const difficultyCounts = prioritizedIssues.reduce(
    (acc, issue) => {
      acc[issue.difficulty] = (acc[issue.difficulty] || 0) + 1
      return acc
    },
    {} as Record<DifficultyLevel, number>
  )

  return (
    <div className={className}>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900 mb-2">Prioritized Recommendations</h2>
        <p className="text-sm text-slate-600">
          Issues are ranked by severity and impact. Start with easy fixes for quick wins.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <button
          onClick={() => setFilterDifficulty(filterDifficulty === 'easy' ? 'all' : 'easy')}
          className={`p-3 rounded-lg border-2 text-center transition-all touch-manipulation ${
            filterDifficulty === 'easy'
              ? 'border-green-500 bg-green-50'
              : 'border-slate-200 hover:border-green-300'
          }`}
        >
          <div className="text-2xl mb-1">⚡</div>
          <div className="text-lg font-bold text-green-600">{difficultyCounts.easy || 0}</div>
          <div className="text-xs text-slate-600">Easy Fixes</div>
        </button>
        <button
          onClick={() => setFilterDifficulty(filterDifficulty === 'moderate' ? 'all' : 'moderate')}
          className={`p-3 rounded-lg border-2 text-center transition-all touch-manipulation ${
            filterDifficulty === 'moderate'
              ? 'border-yellow-500 bg-yellow-50'
              : 'border-slate-200 hover:border-yellow-300'
          }`}
        >
          <div className="text-2xl mb-1">🔧</div>
          <div className="text-lg font-bold text-yellow-600">{difficultyCounts.moderate || 0}</div>
          <div className="text-xs text-slate-600">Moderate</div>
        </button>
        <button
          onClick={() => setFilterDifficulty(filterDifficulty === 'complex' ? 'all' : 'complex')}
          className={`p-3 rounded-lg border-2 text-center transition-all touch-manipulation ${
            filterDifficulty === 'complex'
              ? 'border-red-500 bg-red-50'
              : 'border-slate-200 hover:border-red-300'
          }`}
        >
          <div className="text-2xl mb-1">🔨</div>
          <div className="text-lg font-bold text-red-600">{difficultyCounts.complex || 0}</div>
          <div className="text-xs text-slate-600">Complex</div>
        </button>
      </div>

      {/* Sort Options */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-sm text-slate-600">Sort by:</span>
        <div className="flex gap-1 flex-wrap">
          {(['priority', 'difficulty', 'impact'] as const).map(option => (
            <button
              key={option}
              onClick={() => setSortBy(option)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors touch-manipulation ${
                sortBy === option
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </button>
          ))}
        </div>
        {filterDifficulty !== 'all' && (
          <button
            onClick={() => setFilterDifficulty('all')}
            className="ml-auto text-sm text-primary-600 hover:text-primary-700 touch-manipulation"
          >
            Clear filter
          </button>
        )}
      </div>

      {/* Recommendations List */}
      <div className="space-y-3">
        {displayedIssues.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            No issues found matching your criteria.
          </div>
        ) : (
          displayedIssues.map((issue, index) => (
            <div
              key={issue.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Main Content - Always Visible */}
              <button
                onClick={() => setExpandedId(expandedId === issue.id ? null : issue.id)}
                className="w-full text-left p-4 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 touch-manipulation"
                aria-expanded={expandedId === issue.id}
              >
                <div className="flex items-start gap-3">
                  {/* Priority Number */}
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600">
                    {index + 1}
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Title and Severity */}
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${severityColors[issue.severity]}`}
                      >
                        {issue.severity.toUpperCase()}
                      </span>
                      <h3 className="font-semibold text-slate-900 text-sm sm:text-base line-clamp-2">
                        {issue.title}
                      </h3>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${difficultyConfig[issue.difficulty]?.color || 'bg-slate-100 text-slate-700 border-slate-200'}`}
                      >
                        <span aria-hidden="true">
                          {difficultyConfig[issue.difficulty]?.icon || '🔧'}
                        </span>
                        <span className="hidden sm:inline">
                          {difficultyConfig[issue.difficulty]?.label || 'Unknown'}
                        </span>
                        <span className="sm:hidden">{issue.difficulty}</span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${impactConfig[issue.impact].color}`}
                      >
                        <span aria-hidden="true">{impactConfig[issue.impact].icon}</span>
                        <span className="hidden sm:inline">{impactConfig[issue.impact].label}</span>
                        <span className="sm:hidden">{issue.impact}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                        ⏱️ {issue.estimatedTime}
                      </span>
                    </div>

                    {/* Description Preview */}
                    <p className="text-sm text-slate-600 line-clamp-2">{issue.description}</p>
                  </div>

                  {/* Expand Arrow */}
                  <svg
                    className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform ${
                      expandedId === issue.id ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </button>

              {/* Expanded Content */}
              {expandedId === issue.id && (
                <div className="px-4 pb-4 pt-0 border-t border-slate-100">
                  {/* Implementation Guide */}
                  <div className="mt-4 p-4 bg-gradient-to-r from-primary-50 to-blue-50 rounded-lg border border-primary-100">
                    <h4 className="font-semibold text-primary-900 mb-2 flex items-center gap-2">
                      <span>📋</span> Implementation Guide
                    </h4>
                    <p className="text-sm text-primary-800 mb-3">{issue.recommendation}</p>

                    {/* Affected Users */}
                    <div className="flex items-start gap-2 text-sm">
                      <span className="text-primary-600">👥</span>
                      <div>
                        <span className="font-medium text-primary-900">Affected Users: </span>
                        <span className="text-primary-700">{issue.affectedUsers}</span>
                      </div>
                    </div>
                  </div>

                  {/* WCAG Reference */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                      WCAG {issue.wcagLevel}
                    </span>
                    <span className="text-sm text-slate-600">{issue.wcagCriteria}</span>
                  </div>

                  {/* Code Snippet Preview */}
                  {issue.codeSnippet && (
                    <div className="mt-3">
                      <div className="text-xs font-medium text-slate-500 mb-1">Quick Fix:</div>
                      <pre className="bg-green-50 border border-green-200 p-3 rounded-lg text-xs overflow-x-auto">
                        <code className="text-green-800">
                          {issue.codeSnippet.after.slice(0, 200)}...
                        </code>
                      </pre>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to={`/issue/${issue.id}`}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors touch-manipulation"
                    >
                      View Details
                      <svg
                        className="w-4 h-4"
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
                    </Link>
                    {issue.resources && issue.resources.length > 0 && (
                      <a
                        href={issue.resources[0].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors touch-manipulation"
                      >
                        Learn More
                        <svg
                          className="w-4 h-4"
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
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Show More */}
      {sortedIssues.length > maxItems && (
        <div className="mt-4 text-center">
          <Link
            to="/results"
            className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium touch-manipulation"
          >
            View all {sortedIssues.length} recommendations
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      )}
    </div>
  )
}

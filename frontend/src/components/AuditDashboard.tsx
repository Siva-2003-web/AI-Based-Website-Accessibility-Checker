import type { AuditResult, AuditIssue, Severity, IssueType, WCAGLevel } from '../types/audit'
import { useState } from 'react'
import ScoreCard from './ScoreCard'
import IssueList from './IssueList'
import FilterControls from './FilterControls'
import SearchBar from './SearchBar'
import ExpandableSection from './ExpandableSection'
import RecommendationCard from './RecommendationCard'
import BeforeAfterView from './BeforeAfterView'
import WCAGBreakdown from './WCAGBreakdown'
import IssueDistributionCharts from './IssueDistributionCharts'

interface AuditDashboardProps {
  result: AuditResult
  className?: string
}

export default function AuditDashboard({ result, className = '' }: AuditDashboardProps) {
  // Safety check for undefined result and required properties
  if (!result) {
    return (
      <div className="bg-error-50 border border-error-200 rounded-lg p-4">
        <p className="text-error-800">Error: No audit result data available</p>
      </div>
    )
  }

  // Create safe score object with defaults
  const safeScore = result.score ?? {
    overall: 0,
    contrast: 0,
    aria: 0,
    keyboard: 0,
    semantic: 0,
    altText: 0,
  }

  // Ensure safeScore has all required properties
  const scoreWithDefaults = {
    overall: safeScore.overall ?? 0,
    contrast: safeScore.contrast ?? 0,
    aria: safeScore.aria ?? 0,
    keyboard: safeScore.keyboard ?? 0,
    semantic: safeScore.semantic ?? 0,
    altText: safeScore.altText ?? 0,
  }

  const [selectedSeverity, setSelectedSeverity] = useState<Severity | 'all'>('all')
  const [selectedType, setSelectedType] = useState<IssueType | 'all'>('all')
  const [selectedWCAG, setSelectedWCAG] = useState<WCAGLevel | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIssue, setSelectedIssue] = useState<AuditIssue | null>(null)

  // Calculate issue counts by type
  const issuesByType = (result.issues || []).reduce(
    (acc, issue) => {
      acc[issue.type] = (acc[issue.type] || 0) + 1
      return acc
    },
    {} as Record<IssueType, number>
  )

  // Filter and search issues
  const filteredIssues = (result.issues || []).filter(issue => {
    const matchesSeverity = selectedSeverity === 'all' || issue.severity === selectedSeverity
    const matchesType = selectedType === 'all' || issue.type === selectedType
    const matchesWCAG = selectedWCAG === 'all' || issue.wcagLevel === selectedWCAG
    const matchesSearch =
      searchQuery === '' ||
      issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.wcagCriteria.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesSeverity && matchesType && matchesWCAG && matchesSearch
  })

  const formatDate = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    if (isNaN(dateObj.getTime())) {
      return 'Invalid date'
    }
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(dateObj)
  }

  return (
    <div className={className}>
      {/* Header */}
      <div className="mb-8 relative overflow-hidden bg-gradient-to-br from-[#141E30] via-[#243B55] to-[#3F5E96] rounded-2xl p-8 shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-3xl font-black text-white drop-shadow-lg">📊 Audit Results</h1>
              {Array.isArray((result as any).analysisWarnings) &&
                (result as any).analysisWarnings.length > 0 && (
                  <span
                    title={(result as any).analysisWarnings.join('\n')}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200 px-2 py-0.5 text-xs font-medium"
                  >
                    ⚠ {(result as any).analysisWarnings.length} warning
                    {(result as any).analysisWarnings.length > 1 ? 's' : ''}
                  </span>
                )}
            </div>
            <p className="text-white/80 font-medium">
              Audited on {formatDate(result.timestamp)} • {result.url}
            </p>
          </div>
          <div className="mt-4 sm:mt-0 text-sm text-white/80 bg-white/10 backdrop-blur-md rounded-xl px-4 py-3 border border-white/20">
            <p className="font-semibold">📋 Standards: {result.standardsLevel}</p>
            <p className="font-semibold">🎯 Depth: {result.auditDepth}</p>
          </div>
        </div>

        {Array.isArray((result as any).analysisWarnings) &&
          (result as any).analysisWarnings.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-3">
              <p className="font-medium">Partial analysis: some checks did not complete.</p>
              <ul className="list-disc pl-5 mt-1 text-sm">
                {((result as any).analysisWarnings as string[]).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
      </div>

      {/* Score Cards Grid */}
      <ExpandableSection title="Accessibility Scores" defaultExpanded={true} className="mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ScoreCard
            title="Overall Score"
            score={scoreWithDefaults.overall}
            color={
              scoreWithDefaults.overall >= 90
                ? 'success'
                : scoreWithDefaults.overall >= 70
                  ? 'warning'
                  : 'error'
            }
            icon="📊"
            description="Overall accessibility compliance"
          />
          <ScoreCard
            title="Color Contrast"
            score={scoreWithDefaults.contrast}
            color={
              scoreWithDefaults.contrast >= 90
                ? 'success'
                : scoreWithDefaults.contrast >= 70
                  ? 'warning'
                  : 'error'
            }
            icon="🎨"
          />
          <ScoreCard
            title="ARIA Attributes"
            score={scoreWithDefaults.aria}
            color={
              scoreWithDefaults.aria >= 90
                ? 'success'
                : scoreWithDefaults.aria >= 70
                  ? 'warning'
                  : 'error'
            }
            icon="♿"
          />
          <ScoreCard
            title="Keyboard Navigation"
            score={scoreWithDefaults.keyboard}
            color={
              scoreWithDefaults.keyboard >= 90
                ? 'success'
                : scoreWithDefaults.keyboard >= 70
                  ? 'warning'
                  : 'error'
            }
            icon="⌨️"
          />
          <ScoreCard
            title="Semantic HTML"
            score={scoreWithDefaults.semantic}
            color={
              scoreWithDefaults.semantic >= 90
                ? 'success'
                : scoreWithDefaults.semantic >= 70
                  ? 'warning'
                  : 'error'
            }
            icon="🏗️"
          />
          <ScoreCard
            title="Alt Text"
            score={scoreWithDefaults.altText}
            color={
              scoreWithDefaults.altText >= 90
                ? 'success'
                : scoreWithDefaults.altText >= 70
                  ? 'warning'
                  : 'error'
            }
            icon="🖼️"
          />
        </div>
      </ExpandableSection>

      {/* WCAG Breakdown */}
      <WCAGBreakdown result={result} className="mb-6" />

      {/* Issue Distribution Charts */}
      <ExpandableSection title="Issue Distribution Charts" defaultExpanded={true} className="mb-6">
        <IssueDistributionCharts result={result} />
      </ExpandableSection>

      {/* Filters and Search */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 to-white border-2 border-indigo-200 rounded-2xl p-6 mb-6 shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-200/50 to-transparent rounded-full blur-2xl" />
        <div className="space-y-4">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search issues by title, description, or WCAG criteria..."
          />
          <FilterControls
            selectedSeverity={selectedSeverity}
            selectedType={selectedType}
            selectedWCAG={selectedWCAG}
            onSeverityChange={setSelectedSeverity}
            onTypeChange={setSelectedType}
            onWCAGChange={setSelectedWCAG}
            issueCounts={{
              total: (result.issues || []).length,
              bySeverity:
                result.issuesBySeverity ||
                (result.issues || []).reduce(
                  (acc, issue) => {
                    acc[issue.severity] = (acc[issue.severity] || 0) + 1
                    return acc
                  },
                  {} as Record<Severity, number>
                ),
              byType: issuesByType,
            }}
          />
        </div>
      </div>

      {/* Issues List */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl p-4 shadow-lg">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            ⚠️ Issues Found{' '}
            <span className="bg-white/20 px-3 py-1 rounded-full text-lg">
              {filteredIssues.length}
            </span>
          </h2>
          {filteredIssues.length !== (result.issues || []).length && (
            <button
              type="button"
              onClick={() => {
                setSelectedSeverity('all')
                setSelectedType('all')
                setSelectedWCAG('all')
                setSearchQuery('')
              }}
              className="text-sm bg-white/20 hover:bg-white/30 text-white font-bold px-4 py-2 rounded-lg transition-all"
            >
              ✕ Clear Filters
            </button>
          )}
        </div>
        <IssueList
          issues={filteredIssues}
          onIssueClick={issue => {
            setSelectedIssue(issue)
            // Scroll to details section
            setTimeout(() => {
              const detailsSection = document.getElementById('issue-details')
              if (detailsSection) {
                detailsSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            }, 100)
          }}
        />
      </div>

      {/* Selected Issue Details */}
      {selectedIssue && (
        <div id="issue-details">
          <ExpandableSection
            title={`Issue Details: ${selectedIssue.title}`}
            defaultExpanded={true}
            onClose={() => setSelectedIssue(null)}
            className="mb-6"
          >
            <div className="space-y-6">
              <RecommendationCard issue={selectedIssue} />
              {selectedIssue.codeSnippet && (
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Code Comparison</h3>
                  <BeforeAfterView issue={selectedIssue} />
                </div>
              )}
            </div>
          </ExpandableSection>
        </div>
      )}
    </div>
  )
}

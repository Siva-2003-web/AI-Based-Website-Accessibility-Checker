import { useState } from 'react'
import {
  ScoreGauge,
  RadarChart,
  TimelineChart,
  PieChart,
  BarChart,
  IssueDistributionCharts,
} from '../components'
import ProfessionalLayout, { GradientBox, AnimatedIcon } from '../components/ProfessionalLayout'
import type { AuditHistoryItem, Severity } from '../types/audit'

// Generate mock audit history for timeline
const generateMockHistory = (): AuditHistoryItem[] => {
  const baseUrl = 'https://example.com'
  const now = Date.now()
  const day = 24 * 60 * 60 * 1000

  return Array.from({ length: 8 }, (_, i) => {
    // Simulate improving scores over time
    const baseScore = 45 + i * 6 + Math.floor(Math.random() * 5)
    const score = Math.min(baseScore, 95)

    return {
      id: `audit-history-${i}`,
      url: baseUrl,
      timestamp: new Date(now - (7 - i) * day * 7), // Weekly audits
      status: 'active',
      score: {
        overall: score,
        contrast: Math.min(score + 5, 100),
        aria: Math.max(score - 10, 30),
        keyboard: score + 3,
        semantic: score - 5,
        altText: Math.max(score - 8, 25),
      },
      standardsLevel: 'WCAG 2.1 Level AA',
      auditDepth: 'Standard',
      totalIssues: Math.max(25 - i * 3, 5),
      issuesBySeverity: {
        critical: Math.max(3 - Math.floor(i / 2), 0),
        high: Math.max(5 - Math.floor(i / 2), 1),
        medium: 6 - Math.floor(i / 3),
        low: 4,
        info: 2,
      } as Record<Severity, number>,
      issuesByType: {
        contrast: 4 - Math.floor(i / 3),
        aria: 5 - Math.floor(i / 2),
        keyboard: 3,
        semantic: 4 - Math.floor(i / 3),
        'alt-text': 3 - Math.floor(i / 3),
        structure: 2,
        other: 1,
      },
      issues: [],
    }
  })
}

export default function VisualizationsPage() {
  const [currentScore] = useState(78)
  const mockHistory = generateMockHistory()
  const latestAudit = mockHistory[mockHistory.length - 1]

  // WCAG Compliance data for radar chart
  const wcagComplianceData = [
    { label: 'Perceivable', value: 82, fullMark: 100 },
    { label: 'Operable', value: 75, fullMark: 100 },
    { label: 'Understandable', value: 88, fullMark: 100 },
    { label: 'Robust', value: 70, fullMark: 100 },
  ]

  // Category scores for radar
  const categoryScoreData = [
    { label: 'Contrast', value: latestAudit.score.contrast, fullMark: 100 },
    { label: 'ARIA', value: latestAudit.score.aria, fullMark: 100 },
    { label: 'Keyboard', value: latestAudit.score.keyboard, fullMark: 100 },
    { label: 'Semantic', value: latestAudit.score.semantic, fullMark: 100 },
    { label: 'Alt Text', value: latestAudit.score.altText, fullMark: 100 },
  ]

  // Severity distribution for pie chart
  const severityData = [
    { label: 'Critical', value: 2, color: '#dc2626' },
    { label: 'High', value: 4, color: '#f97316' },
    { label: 'Medium', value: 6, color: '#eab308' },
    { label: 'Low', value: 4, color: '#3b82f6' },
    { label: 'Info', value: 2, color: '#6b7280' },
  ]

  // Category distribution for bar chart
  const categoryData = [
    { label: 'Contrast', value: 85, color: '#f59e0b' },
    { label: 'ARIA', value: 72, color: '#3b82f6' },
    { label: 'Keyboard', value: 90, color: '#22c55e' },
    { label: 'Semantic', value: 68, color: '#8b5cf6' },
    { label: 'Alt Text', value: 75, color: '#ec4899' },
  ]

  return (
    <ProfessionalLayout
      title="📊 Visualization Dashboard"
      description="Advanced accessibility metrics and charts for comprehensive analysis"
      backgroundVariant="ocean"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Main Score Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Score Gauge */}
          <GradientBox className="lg:col-span-1 flex items-center justify-center">
            <ScoreGauge
              score={currentScore}
              size={280}
              label="Overall Accessibility Score"
              showAnimation={true}
            />
          </GradientBox>

          {/* WCAG Compliance Radar */}
          <GradientBox className="lg:col-span-2">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AnimatedIcon icon="🎯" size="base" />
              WCAG 2.1 Principles Compliance
            </h3>
            <RadarChart
              data={wcagComplianceData}
              title="WCAG 2.1 Principles Compliance"
              size={350}
              showAnimation={true}
            />
          </GradientBox>
        </div>

        {/* Category Radar and Severity Pie */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Category Score Radar */}
          <GradientBox>
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AnimatedIcon icon="📈" size="base" />
              Category Score Breakdown
            </h3>
            <RadarChart
              data={categoryScoreData}
              title="Category Score Breakdown"
              size={320}
              showAnimation={true}
              fillColor="rgba(34, 197, 94, 0.2)"
              strokeColor="#22c55e"
            />
          </GradientBox>

          {/* Severity Distribution */}
          <GradientBox>
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AnimatedIcon icon="⚠️" size="base" />
              Issue Severity Distribution
            </h3>
            <PieChart data={severityData} size={200} />
          </GradientBox>
        </div>

        {/* Timeline Chart */}
        <GradientBox className="mb-8">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <AnimatedIcon icon="📅" size="base" />
            Accessibility Score Timeline
          </h3>
          <TimelineChart audits={mockHistory} title="Accessibility Score Timeline" height={350} />
        </GradientBox>

        {/* Category Scores Bar Chart and Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <GradientBox>
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AnimatedIcon icon="📊" size="base" />
              Category Compliance Scores
            </h3>
            <BarChart
              data={categoryData}
              title="Category Compliance Scores"
              maxValue={100}
              showValues={true}
            />
          </GradientBox>

          {/* Quick Stats */}
          <GradientBox>
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AnimatedIcon icon="📌" size="base" />
              Quick Statistics
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-green-600">
                  {mockHistory[mockHistory.length - 1].score.overall - mockHistory[0].score.overall}
                  %
                </div>
                <div className="text-sm text-green-700 mt-1">Total Improvement</div>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-blue-600">{mockHistory.length}</div>
                <div className="text-sm text-blue-700 mt-1">Total Audits</div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-yellow-600">{latestAudit.totalIssues}</div>
                <div className="text-sm text-yellow-700 mt-1">Current Issues</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-purple-600">
                  {mockHistory[0].totalIssues - latestAudit.totalIssues}
                </div>
                <div className="text-sm text-purple-700 mt-1">Issues Resolved</div>
              </div>
            </div>

            {/* Trend indicators */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-600">Average Weekly Improvement</span>
                <span className="text-sm font-bold text-green-600">+4.2%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-600">Critical Issues Trend</span>
                <span className="text-sm font-bold text-green-600">↓ Decreasing</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-600">Best Category</span>
                <span className="text-sm font-bold text-blue-600">Keyboard (90%)</span>
              </div>
            </div>
          </GradientBox>
        </div>

        {/* Full Distribution Charts */}
        <GradientBox className="mb-8">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <AnimatedIcon icon="🔍" size="base" />
            Detailed Issue Distribution
          </h3>
          <IssueDistributionCharts
            result={{
              id: 'demo',
              url: 'https://example.com',
              timestamp: new Date(),
              score: latestAudit.score,
              issues: [],
              standardsLevel: 'WCAG 2.1 Level AA',
              auditDepth: 'Standard',
              totalIssues: 18,
              issuesBySeverity: {
                critical: 2,
                high: 4,
                medium: 6,
                low: 4,
                info: 2,
              },
              issuesByType: {
                contrast: 4,
                aria: 5,
                keyboard: 2,
                semantic: 3,
                'alt-text': 2,
                structure: 1,
                other: 1,
              },
            }}
          />
        </GradientBox>

        {/* Legend / Help Section */}
        <GradientBox>
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <AnimatedIcon icon="💡" size="base" />
            Understanding the Charts
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <h4 className="font-medium text-slate-900 mb-2">📊 Score Gauge</h4>
              <p className="text-sm text-slate-600">
                Shows the overall accessibility score with a grade (A-F). Scores above 80% indicate
                good accessibility.
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <h4 className="font-medium text-slate-900 mb-2">🎯 Radar Charts</h4>
              <p className="text-sm text-slate-600">
                Visualize multiple accessibility categories at once. Points closer to the edge
                indicate better compliance.
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <h4 className="font-medium text-slate-900 mb-2">📅 Timeline Chart</h4>
              <p className="text-sm text-slate-600">
                Track accessibility improvements over time. Hover over points to see detailed
                information for each audit.
              </p>
            </div>
          </div>
        </GradientBox>
      </div>
    </ProfessionalLayout>
  )
}

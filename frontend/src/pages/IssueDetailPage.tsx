import { useNavigate } from 'react-router-dom'
import type { AuditIssue } from '../types/audit'
import RecommendationCard from '../components/RecommendationCard'
import CodeEditor from '../components/CodeEditor'
import Modal from '../components/Modal'
import ImplementationGuideCard from '../components/ImplementationGuide'
import ProfessionalLayout, { GradientBox, AnimatedIcon } from '../components/ProfessionalLayout'
import { useState } from 'react'

// Mock data - in real app, this would come from API based on issue ID
const mockIssue: AuditIssue = {
  id: 'issue-1',
  type: 'contrast',
  severity: 'high',
  title: 'Insufficient color contrast ratio',
  description:
    'Text color does not meet the minimum contrast ratio of 4.5:1 for normal text and 3:1 for large text. This makes the content difficult to read for users with visual impairments.',
  wcagLevel: 'AA',
  wcagCriteria: '1.4.3 Contrast (Minimum)',
  element: '<p class="text-gray-500">Low contrast text</p>',
  selector: '.text-gray-500',
  line: 42,
  recommendation:
    'Increase the contrast ratio by using darker text colors (e.g., text-gray-700 or text-gray-900) or lighter background colors. Use tools like WebAIM Contrast Checker to verify compliance.',
  codeSnippet: {
    before: `<p class="text-gray-500">
  Low contrast text that is hard to read
</p>`,
    after: `<p class="text-gray-900">
  High contrast text that meets WCAG standards
</p>

<!-- Or with custom colors -->
<p style="color: #1f2937; background-color: #f9fafb;">
  Accessible text with sufficient contrast
</p>`,
    language: 'html',
  },
  resources: [
    {
      title: 'WCAG 1.4.3 Contrast (Minimum)',
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html',
    },
    {
      title: 'WebAIM Contrast Checker',
      url: 'https://webaim.org/resources/contrastchecker/',
    },
    {
      title: 'Understanding Contrast and Color Accessibility',
      url: 'https://www.a11yproject.com/posts/what-is-color-contrast/',
    },
  ],
}

export default function IssueDetailPage() {
  const navigate = useNavigate()
  const [showScreenshotModal, setShowScreenshotModal] = useState(false)

  // In real app, fetch issue by ID from API
  // const { id } = useParams<{ id: string }>()
  // const issue = await fetchIssueById(id)
  const issue = mockIssue

  const severityColors: Record<string, string> = {
    critical: 'bg-error-600 text-white',
    high: 'bg-error-500 text-white',
    medium: 'bg-warning-500 text-white',
    low: 'bg-primary-500 text-white',
    info: 'bg-slate-400 text-white',
  }

  const severityLabels: Record<string, string> = {
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    info: 'Info',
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

  return (
    <ProfessionalLayout
      title="🔍 Issue Details"
      description={`${issue.title} • WCAG ${issue.wcagLevel}`}
      backgroundVariant="ocean"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Navigation */}
          <GradientBox>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to Results
            </button>
          </GradientBox>

          {/* Issue Header */}
          <GradientBox>
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${severityColors[issue.severity] || 'bg-slate-400 text-white'}`}
                >
                  {severityLabels[issue.severity] || issue.severity}
                </span>
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  {typeLabels[issue.type] || issue.type}
                </span>
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  WCAG {issue.wcagLevel}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                <AnimatedIcon icon="⚠️" size="lg" /> {issue.title}
              </h2>
              <p className="text-lg text-slate-600">{issue.description}</p>
            </div>
          </GradientBox>

          {/* WCAG Criterion */}
          <GradientBox className="bg-blue-50 border border-blue-200">
            <div className="flex items-center justify-between flex-col sm:flex-row gap-4">
              <div>
                <h3 className="font-semibold text-blue-900 mb-1 flex items-center gap-2">
                  <AnimatedIcon icon="📋" size="base" />
                  WCAG Criterion
                </h3>
                <p className="text-blue-800">{issue.wcagCriteria}</p>
              </div>
              <a
                href={issue.resources?.[0]?.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
              >
                View Guideline →
              </a>
            </div>
          </GradientBox>

          {/* Element Information */}
          {issue.element && (
            <GradientBox>
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <AnimatedIcon icon="🎯" size="base" />
                Affected Element
              </h3>
              <div className="bg-slate-50 rounded-lg p-4 mb-2 border border-slate-200">
                <code className="text-sm text-slate-900 font-mono break-all">{issue.element}</code>
              </div>
              {issue.selector && (
                <p className="text-sm text-slate-600">
                  <span className="font-medium">Selector:</span>{' '}
                  <code className="bg-slate-100 px-2 py-1 rounded text-slate-900">
                    {issue.selector}
                  </code>
                  {issue.line && (
                    <>
                      {' '}
                      <span className="font-medium">Line:</span> <code>{issue.line}</code>
                    </>
                  )}
                </p>
              )}
            </GradientBox>
          )}

          {/* Screenshot Section */}
          <GradientBox>
            <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AnimatedIcon icon="📸" size="base" />
              Affected Element Preview
            </h2>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div
                className="bg-gradient-to-br from-slate-100 to-slate-50 p-8 flex items-center justify-center min-h-[200px] relative group cursor-pointer hover:from-slate-200 hover:to-slate-100 transition-colors"
                onClick={() => setShowScreenshotModal(true)}
              >
                {/* Placeholder for screenshot */}
                <div className="text-center">
                  <div className="text-5xl mb-4 opacity-60" role="img" aria-hidden="true">
                    📸
                  </div>
                  <p className="text-slate-700 font-medium mb-2">Screenshot Preview</p>
                  <p className="text-sm text-slate-500">Click to view full-size screenshot</p>
                  {/* Highlight affected element */}
                  <div className="mt-6 p-4 bg-yellow-100 border-2 border-yellow-400 rounded-lg inline-block">
                    <p className="text-yellow-900 text-sm font-medium">
                      {issue.element || 'Affected element would be highlighted here'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-500">
              In a real implementation, this would show a screenshot of the page with the affected
              element highlighted.
            </p>
          </GradientBox>

          {/* Recommendation Card */}
          <RecommendationCard issue={issue} />

          {/* Before/After Comparison with Interactive Code Editor */}
          {issue.codeSnippet && (
            <GradientBox>
              <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <AnimatedIcon icon="💻" size="base" />
                Code Comparison
              </h2>
              <CodeEditor issue={issue} showLineNumbers={true} />
            </GradientBox>
          )}

          {/* Implementation Guide Section */}
          <div id="guide">
            <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AnimatedIcon icon="📚" size="base" />
              Implementation Guide
            </h2>
            <ImplementationGuideCard type={issue.type} />
          </div>

          {/* Additional Resources */}
          {issue.resources && issue.resources.length > 0 && (
            <GradientBox>
              <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <AnimatedIcon icon="🔗" size="base" />
                Additional Resources
              </h2>
              <ul className="space-y-3">
                {issue.resources.map((resource, index) => (
                  <li key={index}>
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors group border border-slate-200"
                    >
                      <span className="text-slate-900 font-medium group-hover:text-indigo-600">
                        {resource.title}
                      </span>
                      <svg
                        className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 transition-colors"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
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
            </GradientBox>
          )}

          {/* Screenshot Modal */}
          <Modal
            isOpen={showScreenshotModal}
            onClose={() => setShowScreenshotModal(false)}
            title="Full Screenshot View"
            size="xl"
          >
            <div className="text-center py-8">
              <div className="text-6xl mb-4 opacity-50" role="img" aria-hidden="true">
                📸
              </div>
              <p className="text-slate-600 mb-2">Full Screenshot View</p>
              <p className="text-sm text-slate-500">
                In a real implementation, this would display the full-page screenshot with the
                affected element highlighted.
              </p>
              <div className="mt-6 p-6 bg-yellow-50 rounded-lg border-2 border-yellow-400 inline-block">
                <p className="text-yellow-900 text-sm font-medium">
                  {issue.element || 'Affected element highlighted'}
                </p>
              </div>
            </div>
          </Modal>
        </div>
      </div>
    </ProfessionalLayout>
  )
}

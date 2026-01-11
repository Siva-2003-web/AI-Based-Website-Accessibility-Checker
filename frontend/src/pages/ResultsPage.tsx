import { useState, useEffect } from 'react'
import {
  AuditDashboard,
  ExportControls,
  PrioritizedRecommendations,
  QuickWins,
  SaveReportModal,
} from '../components'
import ProfessionalLayout, { GradientBox, AnimatedIcon } from '../components/ProfessionalLayout'
import type { AuditResult } from '../types/audit'
import { useAuditStore, useResultsStore } from '../store'
import { sampleAuditResult } from '../utils/sampleData'
import { Link } from 'react-router-dom'

export default function ResultsPage() {
  const auditStore = useAuditStore()
  const resultsStore = useResultsStore()
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null)
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showSavedBanner, setShowSavedBanner] = useState(false)
  const [showAutoSaveBanner, setShowAutoSaveBanner] = useState(false)

  // Load audit result from store or last completed audit
  useEffect(() => {
    const loadResult = async () => {
      if (auditStore.lastResult) {
        setAuditResult(auditStore.lastResult)
        // Show auto-save banner when new results are loaded
        setShowAutoSaveBanner(true)
        // Auto-hide after 10 seconds
        setTimeout(() => setShowAutoSaveBanner(false), 10000)
      } else if (auditStore.currentAuditId) {
        const result = await resultsStore.loadResults(auditStore.currentAuditId)
        if (result) {
          setAuditResult(result)
        }
      } else {
        // No result available, use sample data
        setAuditResult(sampleAuditResult)
      }
    }
    loadResult()
  }, [auditStore.lastResult, auditStore.currentAuditId])

  return (
    <ProfessionalLayout
      title="📊 Audit Results"
      description="Detailed accessibility findings and recommendations"
      backgroundVariant="ocean"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {auditResult ? (
          <div className="max-w-7xl mx-auto space-y-6">
            <GradientBox>
              <div className="space-y-4">
                <p className="text-base text-slate-700 font-medium">
                  📍 Audit results for:{' '}
                  <span className="text-slate-900 font-bold">{auditResult.url}</span>
                </p>

                {/* Auto-saved banner */}
                {showAutoSaveBanner && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 sm:p-4 flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-emerald-900 mb-1">
                        ✅ Report Automatically Saved & Downloaded!
                      </p>
                      <p className="text-sm text-emerald-800">
                        • Report saved to{' '}
                        <Link to="/history" className="underline font-semibold hover:no-underline">
                          History
                        </Link>
                        <br />
                        • JSON file downloaded to your device
                        <br />• View detailed report in History section
                      </p>
                    </div>
                    <button
                      onClick={() => setShowAutoSaveBanner(false)}
                      className="text-emerald-700 hover:text-emerald-900 text-xl flex-shrink-0"
                      aria-label="Dismiss"
                    >
                      ×
                    </button>
                  </div>
                )}

                {/* Export and Save Controls */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={() => setShowSaveModal(true)}
                    className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 font-medium transition"
                  >
                    💾 Save Report
                  </button>
                  <div className="flex-1">
                    <ExportControls auditResult={auditResult} />
                  </div>
                </div>

                {/* Saved banner */}
                {showSavedBanner && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4 flex items-center justify-between">
                    <p className="text-sm text-green-800">
                      ✅ Report saved successfully. View it in{' '}
                      <a href="/history" className="underline font-semibold hover:no-underline">
                        History
                      </a>
                      .
                    </p>
                    <button
                      onClick={() => setShowSavedBanner(false)}
                      className="text-green-700 hover:text-green-900 text-xl"
                      aria-label="Dismiss"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </GradientBox>

            {/* Quick Wins Section - Mobile First */}
            <div className="lg:hidden">
              <GradientBox>
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <AnimatedIcon icon="⚡" size="base" />
                  Quick Wins
                </h3>
                <QuickWins issues={auditResult.issues} maxItems={3} />
              </GradientBox>
            </div>

            {/* Main Dashboard */}
            <AuditDashboard result={auditResult} />

            {/* Prioritized Recommendations Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Quick Wins - Desktop Sidebar */}
              <div className="hidden lg:block">
                <GradientBox>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <AnimatedIcon icon="⚡" size="base" />
                    Quick Wins
                  </h3>
                  <QuickWins issues={auditResult.issues} />
                </GradientBox>
              </div>

              {/* Full Recommendations */}
              <div className="lg:col-span-2">
                <GradientBox>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <AnimatedIcon icon="💡" size="base" />
                    Recommendations
                  </h3>
                  <PrioritizedRecommendations issues={auditResult.issues} maxItems={10} />
                </GradientBox>
              </div>
            </div>
          </div>
        ) : (
          <GradientBox className="text-center py-12">
            <p className="text-slate-700 mb-4 text-lg">❌ No audit results available.</p>
            <p className="text-slate-600">Run an audit from the Audit page to see results here.</p>
          </GradientBox>
        )}

        {/* Save Report Modal */}
        {auditResult && auditStore.currentAuditId && (
          <SaveReportModal
            isOpen={showSaveModal}
            onClose={() => setShowSaveModal(false)}
            auditId={auditStore.currentAuditId}
            defaultTitle={`Audit - ${new Date().toLocaleDateString()}`}
            defaultUrl={auditResult.url}
            onSaved={() => setShowSavedBanner(true)}
          />
        )}
      </div>
    </ProfessionalLayout>
  )
}

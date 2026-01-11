import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuditResult } from '../types/audit'
import * as AuditService from '../services/auditService'
import { exportAsJSON } from '../utils/exporters'
import { useReportHistoryStore } from './reportHistoryStore'

export type AuditRunStatus = 'idle' | 'submitting' | 'queued' | 'running' | 'completed' | 'error'

interface AuditState {
  currentAuditId?: string
  status: AuditRunStatus
  progress: number
  error?: string
  lastResult?: AuditResult
  // Actions
  submitUrl: (
    url: string,
    options?: { standardsLevel?: string; auditDepth?: string }
  ) => Promise<string | undefined>
  submitFile: (
    file: File,
    options?: { standardsLevel?: string; auditDepth?: string }
  ) => Promise<string | undefined>
  pollStatus: (id: string) => Promise<boolean> // returns true if completed
  fetchResult: (id: string) => Promise<AuditResult | undefined>
  setError: (error: string | undefined) => void
  reset: () => void
}

export const useAuditStore = create<AuditState>()(
  persist(
    (set, get) => ({
      currentAuditId: undefined,
      status: 'idle',
      progress: 0,
      error: undefined,
      lastResult: undefined,

      async submitUrl(url, options) {
        set({ status: 'submitting', error: undefined, progress: 0 })
        try {
          const job = await AuditService.submitUrlForAudit(url, {
            // Map frontend options to backend expected options if needed
            auditType: options?.auditDepth === 'quick' ? 'quick' : 'full',
          })
          set({ currentAuditId: job.jobId, status: 'queued', progress: 5 })
          return job.jobId
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to submit audit'
          set({ status: 'error', error: message })
        }
      },

      async submitFile(file, options) {
        set({ status: 'submitting', error: undefined, progress: 0 })
        try {
          const job = await AuditService.submitFileForAudit(file, {
            auditType: options?.auditDepth === 'quick' ? 'quick' : 'full',
          })
          set({ currentAuditId: job.jobId, status: 'queued', progress: 5 })
          return job.jobId
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to submit audit'
          set({ status: 'error', error: message })
        }
      },

      async pollStatus(id) {
        try {
          const statusData = await AuditService.checkAuditStatus(id)

          if (statusData.status === 'completed') {
            // Fetch actual results
            const result = await get().fetchResult(id)
            if (result) {
              set({ status: 'completed', progress: 100 })
              return true
            }
          } else if (statusData.status === 'failed') {
            set({ status: 'error', error: statusData.error || 'Audit failed', progress: 0 })
            return true // Stop polling
          } else {
            // Running or pending
            set({
              status: statusData.status === 'active' ? 'running' : 'queued',
              progress: statusData.progress || (statusData.status === 'active' ? 20 : 5),
            })
          }
          return false
        } catch (err) {
          // If 404, maybe invalid ID. If 500, retry.
          console.error('Poll error', err)
          return false
        }
      },

      async fetchResult(id) {
        try {
          const result = await AuditService.fetchAuditResults(id)
          set({ lastResult: result, status: 'completed', progress: 100 })

          // Variable to store the saved report ID for download tracking
          let savedReportId: string | undefined

          // Auto-save to report history
          try {
            const reportStore = useReportHistoryStore.getState()
            const savedReport = await reportStore.saveReport(id, {
              title: `Audit - ${new URL(result.url).hostname} - ${new Date().toLocaleDateString()}`,
              description: `Automatic audit report with ${result.totalIssues} issues found. Overall score: ${result.score.overall}/100`,
              tags: ['auto-saved', `score-${Math.round(result.score.overall / 10) * 10}`],
              isDownloaded: false, // Initially not downloaded
            })
            savedReportId = savedReport?.id
            console.log('✅ Report automatically saved to history')
          } catch (saveErr) {
            console.warn('Failed to auto-save report:', saveErr)
            // Continue even if save fails
          }

          // Auto-download JSON file
          try {
            exportAsJSON(result)
            console.log('✅ Report automatically downloaded as JSON')

            // Mark the report as downloaded after successful download
            if (savedReportId) {
              const reportStore = useReportHistoryStore.getState()
              reportStore.markAsDownloaded(savedReportId)
              console.log('✅ Report marked as downloaded')
            }
          } catch (downloadErr) {
            console.warn('Failed to auto-download report:', downloadErr)
            // Continue even if download fails
          }

          return result
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to fetch audit results'
          set({ status: 'error', error: message })
        }
      },

      reset() {
        set({
          currentAuditId: undefined,
          status: 'idle',
          error: undefined,
          lastResult: undefined,
          progress: 0,
        })
      },

      setError(error) {
        set({ error, status: error ? 'error' : 'idle' })
      },
    }),
    {
      name: 'audit-run-state',
      partialize: state => ({ currentAuditId: state.currentAuditId, lastResult: state.lastResult }),
    }
  )
)

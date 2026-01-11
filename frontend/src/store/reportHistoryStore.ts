import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as ReportService from '../services/reportService'
import type { ReportListItem, SavedReport, ComparisonResult } from '../services/reportService'

// Sample reports for demonstration
const sampleReports: ReportListItem[] = [
  {
    id: 'sample-perfect-score',
    auditId: 'audit-perfect-1',
    title: '✨ Perfect Accessibility - Example Site',
    description:
      'A fully accessible website with zero WCAG violations. Great example of best practices!',
    url: 'https://example-accessible-site.com',
    score: 100,
    totalIssues: 0,
    savedAt: new Date('2026-01-10T10:00:00'),
    tags: ['perfect-score', 'example', 'zero-issues'],
    isDownloaded: true,
  },
  {
    id: 'sample-high-score',
    auditId: 'audit-high-1',
    title: '🌟 High Score Audit - Demo Website',
    description: 'Website with excellent accessibility. Only minor improvements suggested.',
    url: 'https://demo-site.com',
    score: 92,
    totalIssues: 3,
    savedAt: new Date('2026-01-09T14:30:00'),
    tags: ['high-score', 'demo'],
    isDownloaded: true,
  },
]

interface ReportHistoryState {
  reports: ReportListItem[]
  currentReport: SavedReport | null
  comparison: ComparisonResult | null
  isLoading: boolean
  error?: string
  pagination: {
    total: number
    page: number
    limit: number
  }

  // Actions
  loadReports: (params?: {
    page?: number
    limit?: number
    sortBy?: 'savedAt' | 'score' | 'url'
    sortOrder?: 'asc' | 'desc'
  }) => Promise<void>
  loadReport: (reportId: string) => Promise<SavedReport | undefined>
  saveReport: (
    auditId: string,
    metadata?: { title?: string; description?: string; tags?: string[]; isDownloaded?: boolean }
  ) => Promise<SavedReport | undefined>
  updateReport: (
    reportId: string,
    metadata: { title?: string; description?: string; tags?: string[] }
  ) => Promise<void>
  deleteReport: (reportId: string) => Promise<void>
  compareReports: (reportIds: string[]) => Promise<void>
  clearComparison: () => void
  searchReports: (query: string) => Promise<void>
  markAsDownloaded: (reportId: string) => void
  getDownloadedReports: () => ReportListItem[]
  getSearchHistory: () => ReportListItem[]
  clear: () => void
}

export const useReportHistoryStore = create<ReportHistoryState>()(
  persist(
    (set, get) => ({
      reports: sampleReports,
      currentReport: null,
      comparison: null,
      isLoading: false,
      error: undefined,
      pagination: {
        total: sampleReports.length,
        page: 1,
        limit: 20,
      },

      async loadReports(params) {
        set({ isLoading: true, error: undefined })
        try {
          const result = await ReportService.listReports(params)
          set({
            reports: result.reports,
            pagination: {
              total: result.total,
              page: result.page,
              limit: result.limit,
            },
            isLoading: false,
          })
        } catch (error) {
          // On API error, keep existing cached reports and just log the error
          console.warn('Failed to load reports from API, using cached data:', error)
          set({
            error: error instanceof Error ? error.message : 'Failed to load reports',
            isLoading: false,
            // Don't clear existing reports - keep cached data
          })
        }
      },

      async loadReport(reportId) {
        set({ isLoading: true, error: undefined })
        try {
          const report = await ReportService.getReport(reportId)
          set({ currentReport: report, isLoading: false })
          return report
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to load report',
            isLoading: false,
          })
          return undefined
        }
      },

      async saveReport(auditId, metadata) {
        set({ isLoading: true, error: undefined })
        try {
          const saved = await ReportService.saveReport(auditId, metadata)
          // Add to reports list
          set(state => ({
            reports: [
              {
                id: saved.id,
                auditId: saved.auditId,
                title: saved.title,
                description: saved.description,
                url: saved.result.url,
                score: saved.result.score.overall,
                totalIssues: saved.result.totalIssues,
                savedAt: saved.savedAt,
                tags: saved.tags,
                isDownloaded: metadata?.isDownloaded ?? false,
              },
              ...state.reports,
            ],
            currentReport: saved,
            isLoading: false,
          }))
          return saved
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to save report',
            isLoading: false,
          })
          return undefined
        }
      },

      async updateReport(reportId, metadata) {
        set({ isLoading: true, error: undefined })
        try {
          const updated = await ReportService.updateReport(reportId, metadata)
          set(state => ({
            reports: state.reports.map(r =>
              r.id === reportId
                ? {
                    ...r,
                    title: updated.title,
                    description: updated.description,
                    tags: updated.tags,
                  }
                : r
            ),
            currentReport: state.currentReport?.id === reportId ? updated : state.currentReport,
            isLoading: false,
          }))
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to update report',
            isLoading: false,
          })
        }
      },

      async deleteReport(reportId) {
        set({ isLoading: true, error: undefined })
        try {
          await ReportService.deleteReport(reportId)
          set(state => ({
            reports: state.reports.filter(r => r.id !== reportId),
            currentReport: state.currentReport?.id === reportId ? null : state.currentReport,
            isLoading: false,
          }))
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to delete report',
            isLoading: false,
          })
        }
      },

      async compareReports(reportIds) {
        set({ isLoading: true, error: undefined })
        try {
          const comparison = await ReportService.compareReports(reportIds)
          set({ comparison, isLoading: false })
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to compare reports',
            isLoading: false,
          })
        }
      },

      clearComparison() {
        set({ comparison: null })
      },

      async searchReports(query) {
        set({ isLoading: true, error: undefined })
        try {
          const reports = await ReportService.searchReports(query)
          set({ reports, isLoading: false })
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to search reports',
            isLoading: false,
          })
        }
      },

      markAsDownloaded(reportId) {
        set(state => ({
          reports: state.reports.map(r => (r.id === reportId ? { ...r, isDownloaded: true } : r)),
        }))
      },

      getDownloadedReports(): ReportListItem[] {
        return get().reports.filter(r => r.isDownloaded === true)
      },

      getSearchHistory(): ReportListItem[] {
        return get().reports
      },

      clear() {
        set({
          reports: [],
          currentReport: null,
          comparison: null,
          error: undefined,
          pagination: { total: 0, page: 1, limit: 20 },
        })
      },
    }),
    {
      name: 'report-history-storage',
      partialize: state => ({
        reports: state.reports.slice(0, 50), // Keep only last 50 reports in cache
        currentReport: state.currentReport,
      }),
    }
  )
)

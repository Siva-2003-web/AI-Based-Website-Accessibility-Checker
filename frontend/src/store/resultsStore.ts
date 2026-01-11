import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuditResult, AuditIssue } from '../types/audit'
import * as AuditService from '../services/auditService'

interface ResultsState {
  resultsById: Record<string, AuditResult>
  recommendationsByAudit: Record<string, AuditIssue[]>
  isLoading: boolean
  error?: string
  // Actions
  loadResults: (id: string) => Promise<AuditResult | undefined>
  clear: () => void
}

export const useResultsStore = create<ResultsState>()(
  persist(
    set => ({
      resultsById: {},
      recommendationsByAudit: {},
      isLoading: false,
      error: undefined,

      async loadResults(id) {
        set({ isLoading: true, error: undefined })
        try {
          const result = await AuditService.fetchAuditResults(id)
          if (result) {
            set(state => ({ resultsById: { ...state.resultsById, [id]: result } }))
            return result
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to load results'
          set({ error: message })
        } finally {
          set({ isLoading: false })
        }
      },

      clear() {
        set({ resultsById: {}, recommendationsByAudit: {}, error: undefined })
      },
    }),
    { name: 'audit-results-cache' }
  )
)

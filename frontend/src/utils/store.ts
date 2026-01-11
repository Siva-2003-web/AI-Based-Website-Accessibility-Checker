import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuditHistoryItem, AuditStatus } from '../types/audit'

// Main App State
interface AppState {
  isLoading: boolean
  setLoading: (loading: boolean) => void
}

export const useAppStore = create<AppState>(set => ({
  isLoading: false,
  setLoading: (loading: boolean) => set({ isLoading: loading }),
}))

// Audit History State
interface AuditHistoryState {
  audits: AuditHistoryItem[]
  addAudit: (audit: AuditHistoryItem) => void
  removeAudit: (id: string) => void
  updateAuditStatus: (id: string, status: AuditStatus) => void
  updateAuditNotes: (id: string, notes: string) => void
  updateAuditTags: (id: string, tags: string[]) => void
  clearAllAudits: () => void
  getAuditById: (id: string) => AuditHistoryItem | undefined
  getActiveAudits: () => AuditHistoryItem[]
  getArchivedAudits: () => AuditHistoryItem[]
}

export const useAuditHistoryStore = create<AuditHistoryState>()(
  persist(
    (set, get) => ({
      audits: [],

      addAudit: (audit: AuditHistoryItem) =>
        set(state => ({
          audits: [audit, ...state.audits],
        })),

      removeAudit: (id: string) =>
        set(state => ({
          audits: state.audits.filter(a => a.id !== id),
        })),

      updateAuditStatus: (id: string, status: AuditStatus) =>
        set(state => ({
          audits: state.audits.map(a => (a.id === id ? { ...a, status } : a)),
        })),

      updateAuditNotes: (id: string, notes: string) =>
        set(state => ({
          audits: state.audits.map(a => (a.id === id ? { ...a, notes } : a)),
        })),

      updateAuditTags: (id: string, tags: string[]) =>
        set(state => ({
          audits: state.audits.map(a => (a.id === id ? { ...a, tags } : a)),
        })),

      clearAllAudits: () => set({ audits: [] }),

      getAuditById: (id: string) => get().audits.find(a => a.id === id),

      getActiveAudits: () => get().audits.filter(a => a.status === 'active'),

      getArchivedAudits: () => get().audits.filter(a => a.status === 'archived'),
    }),
    {
      name: 'audit-history-storage',
      // Custom serializer to handle Date objects
      storage: {
        getItem: name => {
          const str = localStorage.getItem(name)
          if (!str) return null
          const parsed = JSON.parse(str)
          // Convert timestamp strings back to Date objects
          if (parsed.state?.audits) {
            parsed.state.audits = parsed.state.audits.map((a: AuditHistoryItem) => ({
              ...a,
              timestamp: new Date(a.timestamp),
            }))
          }
          return parsed
        },
        setItem: (name, value) => {
          localStorage.setItem(name, JSON.stringify(value))
        },
        removeItem: name => {
          localStorage.removeItem(name)
        },
      },
    }
  )
)

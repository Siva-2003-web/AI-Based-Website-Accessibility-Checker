import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeMode = 'light' | 'dark' | 'system'

interface PreferencesState {
  theme: ThemeMode
  standardsLevel: 'wcag21aa' | 'wcag21aaa' | 'wcag20aa'
  auditDepth: 'quick' | 'standard' | 'deep'
  showTooltips: boolean
  // Actions
  setTheme: (t: ThemeMode) => void
  setStandardsLevel: (s: PreferencesState['standardsLevel']) => void
  setAuditDepth: (d: PreferencesState['auditDepth']) => void
  toggleTooltips: () => void
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    set => ({
      theme: 'system',
      standardsLevel: 'wcag21aa',
      auditDepth: 'standard',
      showTooltips: true,

      setTheme: t => set({ theme: t }),
      setStandardsLevel: s => set({ standardsLevel: s }),
      setAuditDepth: d => set({ auditDepth: d }),
      toggleTooltips: () => set(s => ({ showTooltips: !s.showTooltips })),
    }),
    { name: 'user-preferences' }
  )
)

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface OnboardingState {
  hasCompleted: boolean
  isOpen: boolean
  currentStep: number
  startTour: () => void
  nextStep: () => void
  prevStep: () => void
  skipTour: () => void
  completeTour: () => void
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      hasCompleted: false,
      isOpen: false,
      currentStep: 0,
      startTour: () => {
        if (get().hasCompleted) return
        set({ isOpen: true, currentStep: 0 })
      },
      nextStep: () =>
        set(state => {
          const next = state.currentStep + 1
          return { currentStep: next }
        }),
      prevStep: () => set(state => ({ currentStep: Math.max(0, state.currentStep - 1) })),
      skipTour: () => set({ isOpen: false, hasCompleted: true }),
      completeTour: () => set({ isOpen: false, hasCompleted: true, currentStep: 0 }),
    }),
    { name: 'onboarding-state' }
  )
)

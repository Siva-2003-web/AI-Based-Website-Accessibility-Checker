import { useEffect, useMemo } from 'react'
import Modal from './Modal'
import { useOnboardingStore } from '../store'

const steps = [
  {
    title: 'Run your first audit',
    body: 'Head to the Audit page, enter a URL or upload HTML, choose WCAG level and audit depth, then start scanning.',
    action: 'Go to Audit',
    href: '/audit',
  },
  {
    title: 'Review results',
    body: 'See overall scores, contrast checks, ARIA issues, and quick wins on the Results page right after the scan finishes.',
    action: 'View Results',
    href: '/results',
  },
  {
    title: 'Save and compare',
    body: 'Save reports to History and pick any two to compare trends, deltas, and resolved vs new issues.',
    action: 'Open History',
    href: '/history',
  },
  {
    title: 'Share findings',
    body: 'Export JSON, CSV, HTML, or PDF to share with devs, PMs, or clients directly from Results or saved reports.',
    action: 'Export options',
    href: '/results',
  },
]

export default function OnboardingTour() {
  const {
    isOpen,
    hasCompleted,
    currentStep,
    startTour,
    nextStep,
    prevStep,
    skipTour,
    completeTour,
  } = useOnboardingStore()

  useEffect(() => {
    if (!hasCompleted && !isOpen) {
      startTour()
    }
  }, [hasCompleted, isOpen, startTour])

  const step = useMemo(() => steps[Math.min(currentStep, steps.length - 1)], [currentStep])
  const isLast = currentStep >= steps.length - 1

  if (!isOpen || !step) return null

  return (
    <Modal isOpen={isOpen} onClose={skipTour} title="Quick tour" size="md">
      <div className="space-y-4">
        <div>
          <p className="text-sm text-slate-600">
            Step {currentStep + 1} of {steps.length}
          </p>
          <h3 className="text-lg font-semibold text-slate-900 mt-1">{step.title}</h3>
          <p className="text-sm text-slate-700 mt-2">{step.body}</p>
        </div>

        <div className="flex items-center justify-between">
          <a
            href={step.href}
            className="text-primary-700 underline font-medium text-sm"
            onClick={completeTour}
          >
            {step.action}
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={skipTour}
              className="px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Skip
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevStep}
                className="px-3 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
                disabled={currentStep === 0}
              >
                Back
              </button>
              <button
                type="button"
                onClick={isLast ? completeTour : nextStep}
                className="px-4 py-2 text-sm font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700"
              >
                {isLast ? 'Done' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}

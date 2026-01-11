import Modal from './Modal'
import TermTooltip from './TermTooltip'

interface HelpModalProps {
  isOpen: boolean
  onClose: () => void
}

const faqs = [
  {
    question: 'What is WCAG and why does it matter?',
    answer:
      'WCAG (Web Content Accessibility Guidelines) is the global standard for building accessible websites. Meeting WCAG helps ensure your site works for people using screen readers, keyboard navigation, and assistive tech.',
  },
  {
    question: 'Which WCAG levels do you support?',
    answer:
      'Audits cover WCAG 2.0 and 2.1 at A/AA/AAA. You can choose your target level in the audit options before scanning.',
  },
  {
    question: 'How do I interpret the accessibility score?',
    answer:
      'Scores summarize how many checks passed relative to total checks, weighted by severity. High-impact failures like critical contrast issues affect the score more than minor warnings.',
  },
  {
    question: 'Can I compare two reports?',
    answer:
      'Yes. Save reports from the Results page, then open History to select two saved runs and click Compare to see deltas and timelines.',
  },
  {
    question: 'How do I export results?',
    answer:
      'Use Export on the Results page to download JSON, CSV, HTML, or PDF. Saved reports can also be exported from the History and Report Detail pages.',
  },
]

const quickTips = [
  'Use keyboard navigation (Tab/Shift+Tab) to move through modals and menus.',
  'Set your target WCAG level before running an audit to tailor the checks.',
  'Save a report after each meaningful release so you can compare regressions.',
  'Use Quick Wins to knock out the highest-impact fixes first.',
]

export default function HelpModal({ isOpen, onClose }: HelpModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Help & Documentation" size="lg">
      <div className="space-y-6">
        <section aria-labelledby="help-overview">
          <div className="flex items-center gap-2 mb-2">
            <h3 id="help-overview" className="text-lg font-semibold text-slate-900">
              Quick Overview
            </h3>
            <TermTooltip
              term="WCAG"
              description="Web Content Accessibility Guidelines, the standard for accessible web experiences."
            />
          </div>
          <p className="text-sm text-slate-700">
            Run an audit from the Audit page, review results in Results, save snapshots to History,
            and compare any two runs to see improvements over time.
          </p>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 border border-slate-200 rounded-lg bg-slate-50">
              <p className="text-sm font-semibold text-slate-900">Need to start?</p>
              <p className="text-sm text-slate-700">
                Go to Audit and enter a URL or upload HTML, then pick WCAG level and depth.
              </p>
            </div>
            <div className="p-3 border border-slate-200 rounded-lg bg-slate-50">
              <p className="text-sm font-semibold text-slate-900">Need to share?</p>
              <p className="text-sm text-slate-700">
                Use Export on Results or any saved report to download JSON, CSV, HTML, or PDF.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="help-faq">
          <h3 id="help-faq" className="text-lg font-semibold text-slate-900 mb-2">
            Frequently Asked Questions
          </h3>
          <div className="space-y-3">
            {faqs.map(faq => (
              <div key={faq.question} className="border border-slate-200 rounded-lg p-3">
                <p className="font-semibold text-slate-900">{faq.question}</p>
                <p className="text-sm text-slate-700 mt-1">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="help-tips">
          <h3 id="help-tips" className="text-lg font-semibold text-slate-900 mb-2">
            Quick Tips
          </h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
            {quickTips.map(tip => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="help-support">
          <h3 id="help-support" className="text-lg font-semibold text-slate-900 mb-2">
            Need more help?
          </h3>
          <div className="space-y-2 text-sm text-slate-700">
            <p>
              Contact support:{' '}
              <a className="text-primary-700 underline" href="mailto:support@a11y-checker.dev">
                support@a11y-checker.dev
              </a>
            </p>
            <p>
              Docs (coming soon):{' '}
              <span className="text-slate-600">A full knowledge base is on the way.</span>
            </p>
          </div>
        </section>
      </div>
    </Modal>
  )
}

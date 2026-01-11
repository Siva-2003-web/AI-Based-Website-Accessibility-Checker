import type { ReactNode } from 'react'
import { useState } from 'react'

interface ExpandableSectionProps {
  title: string
  children: ReactNode
  defaultExpanded?: boolean
  onClose?: () => void
  className?: string
  icon?: ReactNode
}

export default function ExpandableSection({
  title,
  children,
  defaultExpanded = false,
  onClose,
  className = '',
  icon,
}: ExpandableSectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)

  const toggle = () => {
    setIsExpanded(!isExpanded)
  }

  return (
    <div
      className={`border-2 border-indigo-200 rounded-2xl overflow-hidden shadow-lg ${className}`}
    >
      <button
        type="button"
        onClick={toggle}
        className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 via-blue-50 to-slate-50 hover:from-slate-100 hover:via-blue-100 hover:to-slate-100 transition-all text-left focus:outline-none focus:ring-2 focus:ring-[#3F5E96]"
        aria-expanded={isExpanded}
        aria-controls={`section-content-${title.replace(/\s+/g, '-').toLowerCase()}`}
      >
        <div className="flex items-center gap-3">
          {icon && (
            <span className="text-2xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white w-10 h-10 rounded-xl flex items-center justify-center shadow-md">
              {icon}
            </span>
          )}
          <h2 className="text-lg font-bold bg-gradient-to-r from-indigo-700 to-purple-700 bg-clip-text text-transparent">
            {title}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {onClose && isExpanded && (
            <div
              role="button"
              tabIndex={0}
              onClick={e => {
                e.stopPropagation()
                onClose()
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation()
                  e.preventDefault()
                  onClose()
                }
              }}
              className="p-1 rounded hover:bg-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
              aria-label="Close section"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
          )}
          <svg
            className={`w-5 h-5 text-indigo-600 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>
      {isExpanded && (
        <div
          id={`section-content-${title.replace(/\s+/g, '-').toLowerCase()}`}
          className="p-4 bg-gradient-to-br from-white to-slate-50"
        >
          {children}
        </div>
      )}
    </div>
  )
}

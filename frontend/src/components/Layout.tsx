import { useState } from 'react'
import type { ReactNode } from 'react'
import Header from './Header'
import Footer from './Footer'
import Sidebar from './Sidebar'
import Notifications from './Notifications'
import ErrorBoundary from './ErrorBoundary'
import HelpModal from './HelpModal'
import OnboardingTour from './OnboardingTour'

interface LayoutProps {
  children: ReactNode
  showSidebar?: boolean
  sidebarContent?: ReactNode
}

export default function Layout({ children, showSidebar = false, sidebarContent }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col">
      <Notifications />

      {/* Skip to content for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 px-3 py-2 bg-white border border-slate-300 rounded shadow"
      >
        Skip to content
      </a>

      <Header onOpenHelp={() => setHelpOpen(true)} />

      <div className="flex flex-1">
        {showSidebar && (
          <>
            <button
              type="button"
              className="lg:hidden fixed bottom-4 right-4 z-30 p-3 bg-primary-600 text-white rounded-full shadow-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)}>
              {sidebarContent}
            </Sidebar>
          </>
        )}

        <ErrorBoundary>
          <main
            id="main-content"
            className={`flex-1 ${showSidebar ? 'lg:ml-64' : ''} transition-all duration-300`}
            role="main"
          >
            {children}
          </main>
        </ErrorBoundary>
      </div>

      <Footer />

      <HelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
      <OnboardingTour />
    </div>
  )
}

import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'

interface HeaderProps {
  onOpenHelp?: () => void
}

const navigation = [
  { name: 'Home', href: '/', icon: '🏠' },
  { name: 'Audit', href: '/audit', icon: '🔍' },
  { name: 'History', href: '/history', icon: '📋' },
  { name: 'Reports', href: '/reports', icon: '📊' },
]

export default function Header({ onOpenHelp }: HeaderProps) {
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  // Close mobile menu on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileMenuOpen])

  return (
    <header className="bg-gradient-to-r from-[#141E30] via-[#243B55] to-[#3F5E96] sticky top-0 z-50 shadow-xl safe-area-top">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link
              to="/"
              className="flex items-center space-x-2 hover:opacity-90 transition-opacity no-underline touch-manipulation group"
            >
              <div
                className="text-xl sm:text-2xl bg-white/20 backdrop-blur-md p-2 rounded-xl group-hover:scale-110 transition-transform"
                role="img"
                aria-label="Accessibility checker logo"
              >
                ♿
              </div>
              <span className="text-lg sm:text-xl font-black text-white drop-shadow-lg">
                A11y Checker
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:space-x-1">
            {navigation.map(item => {
              const isActive = location.pathname === item.href
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`px-3 lg:px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 no-underline ${
                    isActive
                      ? 'bg-white/30 text-white shadow-lg backdrop-blur-md'
                      : 'text-white/80 hover:bg-white/20 hover:text-white'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="mr-1.5 lg:mr-2" aria-hidden="true">
                    {item.icon}
                  </span>
                  {item.name}
                </Link>
              )
            })}
            <button
              type="button"
              onClick={onOpenHelp}
              className="ml-2 px-3 lg:px-4 py-2 rounded-xl text-sm font-bold text-white/80 hover:bg-white/20 hover:text-white focus:outline-none focus:ring-2 focus:ring-white transition-all"
            >
              <span className="mr-1.5" aria-hidden="true">
                ❓
              </span>
              Help
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden p-2.5 rounded-xl text-white hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center transition-all"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg
              className="h-6 w-6 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Overlay */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/20 z-40 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Menu Panel */}
          <div
            id="mobile-menu"
            className="fixed top-14 left-0 right-0 bottom-0 bg-white z-50 md:hidden overflow-y-auto safe-area-bottom"
          >
            <div className="p-4 space-y-1">
              {navigation.map(item => {
                const isActive = location.pathname === item.href
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center px-4 py-3.5 rounded-xl text-base font-medium touch-manipulation no-underline min-h-[48px] ${
                      isActive
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="mr-4 text-xl" aria-hidden="true">
                      {item.icon}
                    </span>
                    {item.name}
                  </Link>
                )
              })}
            </div>

            {/* Quick Actions in Mobile Menu */}
            <div className="p-4 border-t border-slate-200 mt-2">
              <Link
                to="/audit"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center w-full px-4 py-3 bg-primary-600 text-white rounded-xl font-medium touch-manipulation no-underline active:bg-primary-700"
              >
                <span className="mr-2">🔍</span>
                Start New Audit
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onOpenHelp?.()
                }}
                className="mt-3 w-full px-4 py-3 border border-slate-200 rounded-xl text-slate-700 font-medium hover:bg-slate-100"
              >
                ❓ Help & Docs
              </button>
            </div>
          </div>
        </>
      )}
    </header>
  )
}

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer
      className="bg-gradient-to-r from-slate-900 via-indigo-900 to-purple-900 mt-auto"
      role="contentinfo"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About Section */}
          <div className="relative overflow-hidden bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-[#3F5E96]/20 to-transparent rounded-full blur-xl" />
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span className="bg-gradient-to-r from-indigo-400 to-purple-400 text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">
                ℹ️
              </span>
              About
            </h3>
            <p className="text-sm text-white/70 leading-relaxed">
              AI-powered accessibility checker to audit websites for WCAG compliance and provide
              automated improvement suggestions.
            </p>
          </div>

          {/* Quick Links */}
          <div className="relative overflow-hidden bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-[#3F5E96]/20 to-transparent rounded-full blur-xl" />
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span className="bg-gradient-to-r from-[#141E30] to-[#3F5E96] text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">
                🔗
              </span>
              Quick Links
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="/audit"
                  className="text-white/70 hover:text-white transition-colors flex items-center gap-2 group"
                >
                  <span className="group-hover:translate-x-1 transition-transform">→</span> Start
                  Audit
                </a>
              </li>
              <li>
                <a
                  href="/reports"
                  className="text-white/70 hover:text-white transition-colors flex items-center gap-2 group"
                >
                  <span className="group-hover:translate-x-1 transition-transform">→</span> View
                  Reports
                </a>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="relative overflow-hidden bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-pink-400/20 to-transparent rounded-full blur-xl" />
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span className="bg-gradient-to-r from-pink-400 to-red-400 text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">
                📚
              </span>
              Resources
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="https://www.w3.org/WAI/WCAG21/quickref/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/70 hover:text-white transition-colors flex items-center gap-2 group"
                >
                  <span className="group-hover:translate-x-1 transition-transform">→</span> WCAG
                  Guidelines
                </a>
              </li>
              <li>
                <a
                  href="https://www.w3.org/WAI/ARIA/apg/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/70 hover:text-white transition-colors flex items-center gap-2 group"
                >
                  <span className="group-hover:translate-x-1 transition-transform">→</span> ARIA
                  Patterns
                </a>
              </li>
              <li>
                <a
                  href="https://www.a11yproject.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/70 hover:text-white transition-colors flex items-center gap-2 group"
                >
                  <span className="group-hover:translate-x-1 transition-transform">→</span> A11y
                  Project
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-8 border-t border-white/10">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <p className="text-sm text-white/60 flex items-center gap-2">
              <span className="text-lg">♿</span> © {currentYear} AI Accessibility Checker. All
              rights reserved.
            </p>
            <div className="flex space-x-6 text-sm text-white/60">
              <a href="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </a>
              <a href="/terms" className="hover:text-white transition-colors">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

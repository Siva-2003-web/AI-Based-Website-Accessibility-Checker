import { Link } from 'react-router-dom'

export default function HomePage() {
  const features = [
    {
      icon: '🔍',
      title: 'Comprehensive Auditing',
      description: 'AI-powered deep analysis of your website for WCAG 2.1 compliance standards',
    },
    {
      icon: '🎯',
      title: 'Automated Recommendations',
      description: 'Get specific, actionable suggestions with code examples for each issue',
    },
    {
      icon: '📊',
      title: 'Detailed Reports',
      description: 'Visual scorecards and detailed breakdowns by category and severity',
    },
    {
      icon: '⚡',
      title: 'Fast & Accurate',
      description: 'Real-time scanning with high accuracy using advanced AI models',
    },
    {
      icon: '♿',
      title: 'WCAG Compliant',
      description: 'Full support for WCAG 2.0 and 2.1 standards at all levels (A, AA, AAA)',
    },
    {
      icon: '🔧',
      title: 'Developer-Friendly',
      description: 'Code snippets, selectors, and before/after comparisons for easy fixes',
    },
  ]

  const quickStartSteps = [
    {
      step: 1,
      title: 'Enter URL or Upload File',
      description: 'Provide your website URL or upload an HTML file for analysis',
      icon: '🌐',
    },
    {
      step: 2,
      title: 'Configure Options',
      description: 'Choose audit depth and WCAG standards level',
      icon: '⚙️',
    },
    {
      step: 3,
      title: 'Run Audit',
      description: 'Click to start scanning - results appear in real-time',
      icon: '▶️',
    },
    {
      step: 4,
      title: 'Review Results',
      description: 'Explore detailed reports, scores, and improvement suggestions',
      icon: '📋',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#141E30] via-[#243B55] to-[#3F5E96] overflow-hidden">
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/5 pointer-events-none" />

      {/* Floating decorative elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl animate-float" />
        <div
          className="absolute bottom-32 right-10 w-96 h-96 bg-blue-300/5 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '2s' }}
        />
        <div
          className="absolute top-1/3 right-1/4 w-80 h-80 bg-cyan-400/5 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '4s' }}
        />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Hero Content */}
          <div className="text-white space-y-8 animate-fade-in">
            <div className="space-y-6">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight">
                {['Make', 'Your', 'Website'].map((word, index) => (
                  <span
                    key={word}
                    className="inline-block opacity-0 animate-word-appear bg-gradient-to-r from-yellow-200 to-orange-300 bg-clip-text text-transparent"
                    style={{ animationDelay: `${index * 0.5}s` }}
                  >
                    {word}{' '}
                  </span>
                ))}
                <span className="block">
                  {['Accessible', 'to', 'All'].map((word, index) => (
                    <span
                      key={word}
                      className="inline-block opacity-0 animate-word-appear bg-gradient-to-r from-yellow-200 to-orange-300 bg-clip-text text-transparent"
                      style={{ animationDelay: `${(index + 3) * 0.5}s` }}
                    >
                      {word}{' '}
                    </span>
                  ))}
                </span>
              </h1>
              <p className="text-xl sm:text-2xl text-white/90 font-medium leading-relaxed">
                Automated accessibility auditing tool that helps you find and fix WCAG compliance
                issues instantly.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-8">
              <Link
                to="/audit"
                className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-200 transform group"
              >
                <span>🚀 Start Free Audit</span>
              </Link>
              <Link
                to="/results"
                className="inline-flex items-center justify-center px-8 py-4 bg-white/20 backdrop-blur-md text-white font-bold text-lg rounded-xl border-2 border-white/40 hover:bg-white/30 hover:-translate-y-1 transition-all duration-200 transform"
              >
                <span>📚 View Sample Report</span>
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="pt-8 space-y-3">
              <div className="flex items-center gap-3 text-white/80">
                <span className="text-2xl">✅</span>
                <span className="font-medium">100% Free & No Account Required</span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <span className="text-2xl">⚡</span>
                <span className="font-medium">Results in Seconds</span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <span className="text-2xl">🔒</span>
                <span className="font-medium">Your Data is Private</span>
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative hidden lg:block">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-gradient-to-br from-white to-slate-100 p-12 aspect-square flex items-center justify-center">
                <div className="text-center space-y-6">
                  <div className="text-7xl">🎯</div>
                  <div className="text-3xl font-black bg-gradient-to-r from-[#141E30] to-[#3F5E96] bg-clip-text text-transparent">
                    Accessibility First
                  </div>
                  <p className="text-slate-600 font-medium text-lg">
                    Make your website inclusive for everyone
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">Powerful Features</h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto font-medium">
            Everything you need to ensure your website is accessible to everyone
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="relative overflow-hidden bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:bg-white/15 hover:border-white/40 transition-all duration-300 hover:-translate-y-2 group shadow-lg"
            >
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="relative z-10">
                <div className="text-6xl mb-4 group-hover:animate-bounce">{feature.icon}</div>
                <h3 className="text-2xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-white/80 font-medium leading-relaxed">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Start Section */}
      <section className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Quick Start in 4 Steps
          </h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto font-medium">
            Get your first audit report in minutes
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickStartSteps.map((item, index) => (
            <div key={index} className="relative">
              {/* Connection line */}
              {index < quickStartSteps.length - 1 && (
                <div className="hidden lg:block absolute top-24 -right-3 w-6 h-1 bg-gradient-to-r from-white to-transparent" />
              )}

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 h-full">
                {/* Step number circle */}
                <div className="absolute -top-5 left-6 w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-black text-xl">{item.step}</span>
                </div>

                <div className="mt-4 space-y-4">
                  <div className="text-5xl mb-3">{item.icon}</div>
                  <h3 className="text-2xl font-bold text-white">{item.title}</h3>
                  <p className="text-white/80 font-medium">{item.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <Link
            to="/audit"
            className="inline-flex items-center justify-center px-10 py-5 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold text-xl rounded-xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-200 transform"
          >
            <span>🚀 Start Your Free Audit Now</span>
          </Link>
        </div>
      </section>

      {/* Why Accessibility Matters */}
      <section className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-12 border border-white/20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl sm:text-5xl font-black text-white mb-6">
                Why Accessibility Matters
              </h2>
              <div className="space-y-6 text-white/80 font-medium text-lg">
                <p>
                  Web accessibility ensures that people with disabilities can perceive, understand,
                  navigate, and interact with your website.
                </p>
                <p>
                  It's not just the right thing to do—it's a legal requirement in many countries.
                </p>
                <div className="pt-6 space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">👥</span>
                    <span>
                      <strong className="text-white">Reach More Users:</strong> Help people with
                      disabilities access your site
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">⚖️</span>
                    <span>
                      <strong className="text-white">Legal Compliance:</strong> Meet WCAG and
                      regional accessibility laws
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">📈</span>
                    <span>
                      <strong className="text-white">SEO Benefits:</strong> Accessible sites rank
                      better in search results
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">⭐</span>
                    <span>
                      <strong className="text-white">Better UX:</strong> Accessibility improvements
                      benefit everyone
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div className="bg-gradient-to-br from-white to-slate-100 rounded-2xl p-12 shadow-2xl">
                <div className="space-y-6 text-center">
                  <div className="text-6xl">♿</div>
                  <div className="space-y-2">
                    <div className="text-4xl font-black bg-gradient-to-r from-[#141E30] to-[#3F5E96] bg-clip-text text-transparent">
                      1 in 4
                    </div>
                    <p className="text-slate-600 font-medium text-lg">
                      Adults in the US have some type of disability
                    </p>
                  </div>
                  <div className="pt-8 border-t border-slate-300">
                    <p className="text-slate-700 font-medium">
                      Making your site accessible opens it to millions of potential users
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { number: '1000+', label: 'Websites Audited', icon: '🌐' },
            { number: '50K+', label: 'Issues Fixed', icon: '✅' },
            { number: '98%', label: 'User Satisfaction', icon: '⭐' },
            { number: '24/7', label: 'Availability', icon: '⏰' },
          ].map((stat, index) => (
            <div
              key={index}
              className="relative overflow-hidden bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 text-center group"
            >
              <div className="relative z-10">
                <div className="text-6xl mb-3 group-hover:scale-110 transition-transform">
                  {stat.icon}
                </div>
                <div className="text-4xl font-black text-white mb-2">{stat.number}</div>
                <p className="text-white/80 font-medium text-lg">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="space-y-8">
          <h2 className="text-4xl sm:text-5xl font-black text-white">
            Ready to Make Your Website Accessible?
          </h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto font-medium">
            Get started with our free accessibility auditor today. No credit card required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/audit"
              className="inline-flex items-center justify-center px-10 py-5 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold text-lg rounded-xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-200 transform"
            >
              <span>🚀 Start Audit</span>
            </Link>
            <Link
              to="/results"
              className="inline-flex items-center justify-center px-10 py-5 bg-white/20 backdrop-blur-md text-white font-bold text-lg rounded-xl border-2 border-white/40 hover:bg-white/30 hover:-translate-y-1 transition-all duration-200"
            >
              <span>📊 View Sample Report</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Floating animation styles */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(-40px) translateX(-10px); }
          75% { transform: translateY(-20px) translateX(10px); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes word-appear {
          0% {
            opacity: 0;
            transform: translateY(30px) scale(0.8);
            filter: blur(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }
        .animate-word-appear {
          animation: word-appear 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  )
}

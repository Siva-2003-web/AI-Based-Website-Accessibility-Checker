import ProfessionalLayout, { GradientBox, AnimatedIcon } from '../components/ProfessionalLayout'

export default function HelpPage() {
  const faqs = [
    {
      question: '🔍 How do I run an accessibility audit?',
      answer:
        'Enter a website URL or upload an HTML file in the Audit page. Select your audit depth and WCAG standards level, then click "Start Accessibility Audit". Results appear in real-time.',
    },
    {
      question: '📊 What do the scores mean?',
      answer:
        "Scores range from 0-100, indicating your website's overall accessibility. 80+ is considered good. Scores are based on WCAG compliance, with critical issues having higher impact on your score.",
    },
    {
      question: '💾 Can I save my reports?',
      answer:
        'Yes! Click "Save Report" on the results page to save your audit report. You can view, compare, and download all saved reports in the History page.',
    },
    {
      question: '⚡ What are "Quick Wins"?',
      answer:
        'Quick Wins are high-impact accessibility fixes that are easy to implement. They have significant positive effects on your overall accessibility score and user experience.',
    },
    {
      question: '🎯 What do different issue severities mean?',
      answer:
        'Critical: Blocks access for some users. High: Significantly impacts usability. Medium: Affects some users noticeably. Low: Minor impact. Info: Helpful suggestions.',
    },
    {
      question: '📚 Where can I learn more about WCAG?',
      answer:
        'Visit the W3C official WCAG guidelines at https://www.w3.org/WAI/WCAG21/quickref/. We also provide resources and learning materials in each issue detail page.',
    },
    {
      question: '🔧 How do I fix accessibility issues?',
      answer:
        'Each issue comes with detailed implementation guides, code examples, and step-by-step instructions. Click on any issue to see specific solutions for your case.',
    },
    {
      question: '🌐 Does your audit work on all websites?',
      answer:
        'Yes, our audits work on any publicly accessible website. For private/password-protected sites, you can upload HTML files directly instead.',
    },
  ]

  const features = [
    {
      icon: '🤖',
      title: 'AI-Powered Analysis',
      description: 'Advanced AI models analyze your website for comprehensive accessibility issues',
    },
    {
      icon: '⚡',
      title: 'Real-Time Results',
      description: 'Get instant accessibility reports without waiting for manual reviews',
    },
    {
      icon: '📖',
      title: 'Detailed Guidance',
      description: 'Step-by-step implementation guides with code examples for each issue',
    },
    {
      icon: '🎯',
      title: 'Priority Recommendations',
      description: 'Quick wins and actionable insights ranked by impact and effort',
    },
    {
      icon: '📊',
      title: 'Visual Reports',
      description: 'Beautiful charts and dashboards to track your accessibility improvements',
    },
    {
      icon: '♿',
      title: 'WCAG Compliant',
      description: 'Full support for WCAG 2.0, 2.1 and testing levels A, AA, AAA',
    },
  ]

  return (
    <ProfessionalLayout
      title="❓ Help & Support"
      description="Find answers to common questions and learn how to use our accessibility audit tool"
      backgroundVariant="ocean"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Getting Started Section */}
          <section>
            <GradientBox>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <AnimatedIcon icon="🚀" size="lg" />
                Getting Started
              </h2>
              <div className="space-y-4">
                <p className="text-slate-700 leading-relaxed">
                  Our accessibility audit tool helps you identify and fix WCAG compliance issues on
                  your website. Whether you're a developer, designer, or project manager, our tool
                  provides the insights you need to make your website accessible to everyone.
                </p>
                <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded">
                  <p className="text-emerald-900 font-medium">
                    💡 Tip: Start with the Audit page to run your first scan. It takes just a few
                    clicks to get comprehensive accessibility results.
                  </p>
                </div>
              </div>
            </GradientBox>
          </section>

          {/* Features Section */}
          <section>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <AnimatedIcon icon="⭐" size="lg" />
              Key Features
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <GradientBox key={index}>
                  <div className="flex items-start gap-3">
                    <div className="text-3xl flex-shrink-0">{feature.icon}</div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{feature.title}</h3>
                      <p className="text-slate-600 text-sm mt-1">{feature.description}</p>
                    </div>
                  </div>
                </GradientBox>
              ))}
            </div>
          </section>

          {/* FAQ Section */}
          <section>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <AnimatedIcon icon="❓" size="lg" />
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <GradientBox key={index}>
                  <details className="group">
                    <summary className="cursor-pointer font-semibold text-slate-900 hover:text-emerald-700 transition-colors flex items-center justify-between">
                      <span>{faq.question}</span>
                      <span className="group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <p className="mt-3 text-slate-600 leading-relaxed">{faq.answer}</p>
                  </details>
                </GradientBox>
              ))}
            </div>
          </section>

          {/* Contact Section */}
          <GradientBox className="bg-emerald-50 border-2 border-emerald-200">
            <h2 className="text-xl sm:text-2xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
              <AnimatedIcon icon="📞" size="base" />
              Need More Help?
            </h2>
            <p className="text-emerald-800 mb-4">
              If you couldn't find the answer you're looking for, we're here to help!
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="mailto:support@example.com"
                className="inline-flex items-center justify-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
              >
                📧 Email Support
              </a>
              <a
                href="#"
                className="inline-flex items-center justify-center gap-2 px-6 py-2 bg-white text-emerald-600 border-2 border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors font-medium"
              >
                💬 Chat with Us
              </a>
            </div>
          </GradientBox>

          {/* Tips Section */}
          <section>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <AnimatedIcon icon="💡" size="lg" />
              Pro Tips
            </h2>
            <div className="space-y-3">
              <GradientBox>
                <p className="font-semibold text-slate-900 mb-2">📱 Test Responsive Design</p>
                <p className="text-slate-600">
                  Run audits at different viewport sizes to ensure accessibility across devices.
                </p>
              </GradientBox>
              <GradientBox>
                <p className="font-semibold text-slate-900 mb-2">🔄 Regular Auditing</p>
                <p className="text-slate-600">
                  Schedule regular audits to catch new issues and track your improvements over time.
                </p>
              </GradientBox>
              <GradientBox>
                <p className="font-semibold text-slate-900 mb-2">👥 Test with Users</p>
                <p className="text-slate-600">
                  Combine automated audits with real user testing from people using assistive
                  technologies.
                </p>
              </GradientBox>
              <GradientBox>
                <p className="font-semibold text-slate-900 mb-2">📚 Learn WCAG</p>
                <p className="text-slate-600">
                  Understanding WCAG standards helps you make better accessibility decisions in your
                  design process.
                </p>
              </GradientBox>
            </div>
          </section>
        </div>
      </div>
    </ProfessionalLayout>
  )
}

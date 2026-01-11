import type { IssueType } from '../types/audit'

interface ImplementationGuide {
  type: IssueType
  title: string
  overview: string
  steps: {
    step: number
    title: string
    description: string
    code?: string
  }[]
  commonMistakes: string[]
  testing: string[]
  resources: { title: string; url: string }[]
}

// Implementation guides for each issue type
export const implementationGuides: Record<IssueType, ImplementationGuide> = {
  'alt-text': {
    type: 'alt-text',
    title: 'Adding Alternative Text to Images',
    overview:
      'Alternative text (alt text) provides a text description of images for users who cannot see them. This includes screen reader users, people with slow connections, and search engines.',
    steps: [
      {
        step: 1,
        title: 'Identify the image purpose',
        description:
          'Determine if the image is decorative, informative, functional, or complex. Decorative images use empty alt text.',
      },
      {
        step: 2,
        title: 'Write descriptive alt text',
        description:
          'For informative images, describe the content and purpose. Be concise but complete.',
        code: '<img src="chart.png" alt="Sales growth chart showing 25% increase from Q1 to Q4 2024">',
      },
      {
        step: 3,
        title: 'Handle decorative images',
        description:
          'For decorative images, use an empty alt attribute so screen readers skip them.',
        code: '<img src="decorative-line.png" alt="">',
      },
      {
        step: 4,
        title: 'Add alt text to linked images',
        description:
          'If an image is inside a link, the alt text should describe where the link goes.',
        code: '<a href="/home"><img src="logo.png" alt="Company Name - Go to Homepage"></a>',
      },
    ],
    commonMistakes: [
      'Starting alt text with "Image of..." or "Picture of..."',
      'Using file names as alt text (e.g., "IMG_1234.jpg")',
      'Making alt text too long (aim for under 125 characters)',
      'Omitting alt attribute entirely (different from empty alt)',
      'Not describing important text within images',
    ],
    testing: [
      'Use a screen reader to hear alt text read aloud',
      'Disable images in browser and verify content is still understandable',
      'Run automated tools like WAVE or axe DevTools',
    ],
    resources: [
      { title: 'WebAIM Alt Text Guide', url: 'https://webaim.org/techniques/alttext/' },
      {
        title: 'W3C Alt Decision Tree',
        url: 'https://www.w3.org/WAI/tutorials/images/decision-tree/',
      },
    ],
  },
  contrast: {
    type: 'contrast',
    title: 'Fixing Color Contrast Issues',
    overview:
      'Sufficient color contrast ensures text is readable for users with low vision or color blindness. WCAG requires a minimum contrast ratio of 4.5:1 for normal text and 3:1 for large text.',
    steps: [
      {
        step: 1,
        title: 'Check current contrast ratio',
        description:
          'Use a contrast checker tool to measure the current ratio between text and background colors.',
      },
      {
        step: 2,
        title: 'Adjust colors to meet minimum ratios',
        description:
          'Modify either the text color or background color (or both) to achieve the required ratio.',
        code: `/* Before: 2.5:1 ratio */
.text { color: #888888; background: #ffffff; }

/* After: 4.8:1 ratio */
.text { color: #595959; background: #ffffff; }`,
      },
      {
        step: 3,
        title: 'Consider large text requirements',
        description:
          'Text 18pt+ (or 14pt+ bold) only needs 3:1 contrast ratio. Regular text needs 4.5:1.',
        code: `/* Large text - 3:1 minimum */
h1 { font-size: 24px; color: #767676; }

/* Body text - 4.5:1 minimum */
p { font-size: 16px; color: #595959; }`,
      },
      {
        step: 4,
        title: "Don't rely on color alone",
        description:
          'Use additional indicators like icons, patterns, or text labels alongside color.',
        code: `/* Error state with color AND icon */
.error {
  color: #d32f2f;
  border-left: 3px solid #d32f2f;
}
.error::before { content: "⚠️ "; }`,
      },
    ],
    commonMistakes: [
      'Only checking one color mode (always test light AND dark mode)',
      'Ignoring placeholder text contrast',
      'Using thin fonts which need higher contrast',
      'Forgetting about focus states and interactive elements',
      'Not testing with actual users who have color vision deficiencies',
    ],
    testing: [
      'Use browser devtools contrast checker',
      'Test with color blindness simulators',
      'Check all interactive states (hover, focus, active)',
    ],
    resources: [
      { title: 'WebAIM Contrast Checker', url: 'https://webaim.org/resources/contrastchecker/' },
      { title: 'Colorsafe Palette Generator', url: 'http://colorsafe.co/' },
    ],
  },
  aria: {
    type: 'aria',
    title: 'Implementing ARIA Correctly',
    overview:
      'ARIA (Accessible Rich Internet Applications) adds semantic information to elements for assistive technologies. Use ARIA only when native HTML semantics are insufficient.',
    steps: [
      {
        step: 1,
        title: 'Prefer native HTML over ARIA',
        description:
          'Use semantic HTML elements first. Only add ARIA when native elements cannot express the interaction.',
        code: `<!-- Prefer this -->
<button>Submit</button>

<!-- Over this -->
<div role="button" tabindex="0">Submit</div>`,
      },
      {
        step: 2,
        title: 'Add appropriate ARIA roles',
        description: 'Use roles to identify element purposes when semantics are unclear.',
        code: `<div role="alert">Your form was submitted successfully!</div>
<nav role="navigation" aria-label="Main menu">...</nav>
<div role="tablist">
  <button role="tab" aria-selected="true">Tab 1</button>
</div>`,
      },
      {
        step: 3,
        title: 'Use ARIA states and properties',
        description: 'Communicate dynamic states to assistive technologies.',
        code: `<button aria-expanded="false" aria-controls="menu">
  Toggle Menu
</button>
<ul id="menu" aria-hidden="true">...</ul>`,
      },
      {
        step: 4,
        title: 'Label interactive elements',
        description: 'Ensure all interactive elements have accessible names.',
        code: `<!-- Using aria-label -->
<button aria-label="Close dialog">×</button>

<!-- Using aria-labelledby -->
<h2 id="dialog-title">Confirm Action</h2>
<div role="dialog" aria-labelledby="dialog-title">...</div>`,
      },
    ],
    commonMistakes: [
      'Using ARIA when native HTML would work',
      'Adding role="button" without keyboard support',
      'Forgetting to update aria-expanded dynamically',
      'Using aria-hidden="true" on focusable elements',
      'Not testing with actual screen readers',
    ],
    testing: [
      'Test with screen readers (NVDA, VoiceOver, JAWS)',
      'Use accessibility tree inspector in browser devtools',
      'Run axe or Lighthouse audits',
    ],
    resources: [
      { title: 'ARIA Authoring Practices', url: 'https://www.w3.org/WAI/ARIA/apg/' },
      { title: 'Using ARIA', url: 'https://www.w3.org/TR/using-aria/' },
    ],
  },
  keyboard: {
    type: 'keyboard',
    title: 'Ensuring Keyboard Accessibility',
    overview:
      'All functionality must be operable via keyboard for users who cannot use a mouse. This includes proper focus management, visible focus indicators, and logical tab order.',
    steps: [
      {
        step: 1,
        title: 'Make all interactive elements focusable',
        description: 'Use native interactive elements or add tabindex for custom controls.',
        code: `<!-- Native - automatically focusable -->
<button>Click me</button>
<a href="/page">Link</a>

<!-- Custom - needs tabindex -->
<div role="button" tabindex="0">Custom Button</div>`,
      },
      {
        step: 2,
        title: 'Add keyboard event handlers',
        description: 'Custom interactive elements need Enter and Space key support.',
        code: `function handleKeyDown(event) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    handleClick();
  }
}

<div role="button" tabindex="0" onKeyDown={handleKeyDown}>
  Custom Button
</div>`,
      },
      {
        step: 3,
        title: 'Ensure visible focus indicators',
        description: 'Focus states must be clearly visible with sufficient contrast.',
        code: `:focus {
  outline: 2px solid #005fcc;
  outline-offset: 2px;
}

/* Never do this without providing alternative focus styles */
:focus { outline: none; } /* BAD! */`,
      },
      {
        step: 4,
        title: 'Manage focus in dynamic content',
        description: 'When content changes, move focus appropriately.',
        code: `// When opening a modal
const modal = document.getElementById('modal');
modal.style.display = 'block';
modal.querySelector('[autofocus]').focus();

// When closing, return focus to trigger
triggerButton.focus();`,
      },
    ],
    commonMistakes: [
      'Removing outline without providing alternative focus styles',
      'Using tabindex values greater than 0',
      'Creating keyboard traps in modals',
      'Not testing with keyboard-only navigation',
      'Assuming mouse hover styles are sufficient',
    ],
    testing: [
      'Navigate entire site using only Tab, Enter, Space, and Arrow keys',
      'Ensure focus is visible at all times',
      'Test that you can escape from modals and dropdowns',
    ],
    resources: [
      { title: 'WebAIM Keyboard Accessibility', url: 'https://webaim.org/techniques/keyboard/' },
      { title: 'Focus Management Guide', url: 'https://web.dev/focus/' },
    ],
  },
  semantic: {
    type: 'semantic',
    title: 'Using Semantic HTML',
    overview:
      'Semantic HTML uses elements that clearly describe their meaning to browsers and assistive technologies. This improves accessibility, SEO, and code maintainability.',
    steps: [
      {
        step: 1,
        title: 'Use heading hierarchy correctly',
        description:
          'Headings should follow a logical order (h1, h2, h3...) without skipping levels.',
        code: `<h1>Page Title</h1>
  <h2>Section One</h2>
    <h3>Subsection</h3>
  <h2>Section Two</h2>`,
      },
      {
        step: 2,
        title: 'Use landmark elements',
        description: 'Landmarks help users navigate and understand page structure.',
        code: `<header>Site header</header>
<nav>Navigation</nav>
<main>
  <article>Main content</article>
  <aside>Sidebar</aside>
</main>
<footer>Site footer</footer>`,
      },
      {
        step: 3,
        title: 'Use lists appropriately',
        description: 'Group related items in ordered or unordered lists.',
        code: `<nav>
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/audit">Audit</a></li>
    <li><a href="/contact">Contact</a></li>
  </ul>
</nav>`,
      },
      {
        step: 4,
        title: 'Use tables for tabular data',
        description: 'Tables should have proper headers and captions.',
        code: `<table>
  <caption>Quarterly Sales Report</caption>
  <thead>
    <tr>
      <th scope="col">Quarter</th>
      <th scope="col">Revenue</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Q1</th>
      <td>$50,000</td>
    </tr>
  </tbody>
</table>`,
      },
    ],
    commonMistakes: [
      'Using divs for everything instead of semantic elements',
      'Skipping heading levels (e.g., h1 to h4)',
      'Using tables for layout',
      'Multiple h1 elements on a page',
      'Using br tags for spacing instead of CSS',
    ],
    testing: [
      'Use document outline tools to check heading structure',
      'Navigate with screen reader landmarks feature',
      'Validate HTML with W3C validator',
    ],
    resources: [
      {
        title: 'HTML5 Semantic Elements',
        url: 'https://developer.mozilla.org/en-US/docs/Glossary/Semantics',
      },
      {
        title: 'WebAIM Semantic Structure',
        url: 'https://webaim.org/techniques/semanticstructure/',
      },
    ],
  },
  structure: {
    type: 'structure',
    title: 'Improving Page Structure',
    overview:
      'Good page structure helps all users understand and navigate content. This includes proper document outline, logical reading order, and clear content organization.',
    steps: [
      {
        step: 1,
        title: 'Define page regions',
        description: 'Use landmark roles to define major page sections.',
        code: `<header role="banner">...</header>
<nav role="navigation" aria-label="Main">...</nav>
<main role="main">...</main>
<aside role="complementary">...</aside>
<footer role="contentinfo">...</footer>`,
      },
      {
        step: 2,
        title: 'Create logical reading order',
        description: 'Ensure DOM order matches visual order for screen readers.',
        code: `<!-- DOM order should match visual order -->
<div class="card">
  <h3>Title</h3>        <!-- Read first -->
  <p>Description</p>    <!-- Read second -->
  <button>Action</button> <!-- Read last -->
</div>`,
      },
      {
        step: 3,
        title: 'Add skip links',
        description: 'Allow keyboard users to skip repetitive content.',
        code: `<body>
  <a href="#main-content" class="skip-link">
    Skip to main content
  </a>
  <nav>...</nav>
  <main id="main-content">...</main>
</body>

<style>
.skip-link {
  position: absolute;
  left: -9999px;
}
.skip-link:focus {
  left: 10px;
  top: 10px;
}
</style>`,
      },
      {
        step: 4,
        title: 'Group related content',
        description: 'Use fieldset, section, and article elements appropriately.',
        code: `<form>
  <fieldset>
    <legend>Shipping Address</legend>
    <label>Street: <input name="street"></label>
    <label>City: <input name="city"></label>
  </fieldset>
</form>`,
      },
    ],
    commonMistakes: [
      'Using CSS to reorder content visually without changing DOM order',
      'Missing skip links on content-heavy pages',
      'Not labeling multiple navigation regions',
      'Inconsistent layout across pages',
      'Hiding content from screen readers that is visible on screen',
    ],
    testing: [
      'Use screen reader to navigate by landmarks',
      'Check tab order matches visual layout',
      'Test skip links work correctly',
    ],
    resources: [
      { title: 'Page Structure Tutorial', url: 'https://www.w3.org/WAI/tutorials/page-structure/' },
      { title: 'Skip Links Guide', url: 'https://webaim.org/techniques/skipnav/' },
    ],
  },
  other: {
    type: 'other',
    title: 'General Accessibility Best Practices',
    overview:
      'Follow general accessibility principles to ensure your content is perceivable, operable, understandable, and robust for all users.',
    steps: [
      {
        step: 1,
        title: 'Ensure text is resizable',
        description:
          'Text should be resizable up to 200% without loss of content or functionality.',
        code: `/* Use relative units */
body { font-size: 100%; }  /* 16px base */
p { font-size: 1rem; }     /* Scales with user settings */
h1 { font-size: 2rem; }

/* Avoid fixed sizes */
p { font-size: 14px; }     /* Won't scale */`,
      },
      {
        step: 2,
        title: 'Provide text alternatives for media',
        description: 'Videos need captions, audio needs transcripts.',
        code: `<video controls>
  <source src="video.mp4" type="video/mp4">
  <track kind="captions" src="captions.vtt" srclang="en" label="English">
</video>

<audio controls>
  <source src="audio.mp3" type="audio/mpeg">
</audio>
<a href="transcript.html">Read transcript</a>`,
      },
      {
        step: 3,
        title: 'Identify page language',
        description: 'Set the language of the page and any content in different languages.',
        code: `<html lang="en">
  <head>...</head>
  <body>
    <p>Hello, welcome to our site.</p>
    <p lang="es">Hola, bienvenido a nuestro sitio.</p>
  </body>
</html>`,
      },
      {
        step: 4,
        title: 'Write clear error messages',
        description: 'Error messages should be specific and helpful.',
        code: `<!-- Bad -->
<span class="error">Invalid input</span>

<!-- Good -->
<span class="error" role="alert">
  Please enter a valid email address (e.g., name@example.com)
</span>`,
      },
    ],
    commonMistakes: [
      'Using px units for font sizes',
      'Auto-playing media without user control',
      'Vague error messages like "An error occurred"',
      'Time limits without extension options',
      'Ignoring reduced motion preferences',
    ],
    testing: [
      'Test with browser zoom at 200%',
      'Check prefers-reduced-motion is respected',
      'Verify all error states are accessible',
    ],
    resources: [
      { title: 'WCAG Quick Reference', url: 'https://www.w3.org/WAI/WCAG21/quickref/' },
      { title: 'A11y Project Checklist', url: 'https://www.a11yproject.com/checklist/' },
    ],
  },
}

interface ImplementationGuideCardProps {
  type: IssueType
  className?: string
  compact?: boolean
}

export default function ImplementationGuideCard({
  type,
  className = '',
  compact = false,
}: ImplementationGuideCardProps) {
  const guide = implementationGuides[type]

  if (compact) {
    return (
      <div className={`bg-white border border-slate-200 rounded-lg p-4 ${className}`}>
        <h4 className="font-semibold text-slate-900 mb-2">{guide.title}</h4>
        <p className="text-sm text-slate-600 mb-3">{guide.overview}</p>
        <div className="text-sm text-primary-600">
          {guide.steps.length} steps • {guide.commonMistakes.length} common mistakes
        </div>
      </div>
    )
  }

  return (
    <div
      className={`bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-slate-300 ${className}`}
    >
      {/* Header */}
      <div className="p-4 sm:p-6 bg-gradient-to-r from-slate-800 to-slate-700 rounded-t-xl">
        <h3 className="text-lg sm:text-xl font-bold text-white">{guide.title}</h3>
        <p className="text-slate-200 text-sm mt-2">{guide.overview}</p>
      </div>

      {/* Steps */}
      <div className="p-4 sm:p-6">
        <h4 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <span>📋</span> Step-by-Step Guide
        </h4>
        <ol className="space-y-4">
          {guide.steps.map(step => (
            <li key={step.step} className="flex gap-3">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-sm font-bold border border-indigo-400">
                {step.step}
              </div>
              <div className="flex-1 min-w-0">
                <h5 className="font-medium text-slate-900">{step.title}</h5>
                <p className="text-sm text-slate-600 mt-1">{step.description}</p>
                {step.code && (
                  <pre className="mt-2 bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto border border-slate-700">
                    <code>{step.code}</code>
                  </pre>
                )}
              </div>
            </li>
          ))}
        </ol>

        {/* Common Mistakes */}
        <div className="mt-6 p-4 bg-gradient-to-br from-rose-50 to-orange-50 border-l-4 border-rose-500 rounded-lg">
          <h4 className="font-semibold text-rose-900 mb-3 flex items-center gap-2">
            <span>⚠️</span> Common Mistakes to Avoid
          </h4>
          <ul className="space-y-2">
            {guide.commonMistakes.map((mistake, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-rose-800">
                <span className="text-rose-400 mt-0.5">•</span>
                {mistake}
              </li>
            ))}
          </ul>
        </div>

        {/* Testing */}
        <div className="mt-4 p-4 bg-gradient-to-br from-emerald-50 to-green-50 border-l-4 border-emerald-500 rounded-lg">
          <h4 className="font-semibold text-emerald-900 mb-3 flex items-center gap-2">
            <span>✓</span> Testing Checklist
          </h4>
          <ul className="space-y-2">
            {guide.testing.map((test, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-emerald-800">
                <span className="text-emerald-400 mt-0.5">☐</span>
                {test}
              </li>
            ))}
          </ul>
        </div>

        {/* Resources */}
        <div className="mt-6">
          <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <span>📚</span> Learn More
          </h4>
          <div className="flex flex-wrap gap-2">
            {guide.resources.map((resource, idx) => (
              <a
                key={idx}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 rounded-lg text-sm hover:from-blue-200 hover:to-indigo-200 transition-colors touch-manipulation border border-blue-300 hover:border-blue-400 font-medium"
              >
                {resource.title}
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

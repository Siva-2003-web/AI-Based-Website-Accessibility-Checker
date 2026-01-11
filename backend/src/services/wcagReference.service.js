/**
 * WCAG 2.1 Standards Reference Database
 * Complete reference for all WCAG success criteria
 */
const wcagCriteria = {
  // WCAG Principle 1: Perceivable
  "1.1.1": {
    id: "1.1.1",
    title: "Non-text Content",
    level: "A",
    principle: "Perceivable",
    guideline: "1.1 Text Alternatives",
    description:
      "All non-text content that is presented to the user has a text alternative that serves the equivalent purpose.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#non-text-content",
    techniques: [
      {
        id: "G94",
        description: "Providing short text alternative for non-text content",
      },
      {
        id: "G95",
        description:
          "Providing short text alternatives that provide a brief description",
      },
      { id: "H37", description: "Using alt attributes on img elements" },
      { id: "H67", description: "Using null alt text for decorative images" },
    ],
    examples: [
      {
        type: "good",
        code: '<img src="cat.jpg" alt="Orange tabby cat sleeping on a couch">',
        description: "Image with descriptive alt text",
      },
      {
        type: "bad",
        code: '<img src="cat.jpg">',
        description: "Image missing alt attribute",
      },
      {
        type: "good",
        code: '<img src="decorative-line.png" alt="" role="presentation">',
        description: "Decorative image with empty alt",
      },
    ],
    commonFails: [
      "Images without alt attributes",
      'Alt text that says "image" or "photo"',
      "Using filename as alt text",
      "Missing text alternatives for icons",
    ],
    testingTips: [
      "Disable images and check if content is still understandable",
      "Use a screen reader to verify alt text is meaningful",
      'Check that decorative images have empty alt=""',
    ],
  },

  "1.2.1": {
    id: "1.2.1",
    title: "Audio-only and Video-only (Prerecorded)",
    level: "A",
    principle: "Perceivable",
    guideline: "1.2 Time-based Media",
    description:
      "For prerecorded audio-only and prerecorded video-only media, alternatives are provided.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/audio-only-and-video-only-prerecorded.html",
    howToMeet:
      "https://www.w3.org/WAI/WCAG21/quickref/#audio-only-and-video-only-prerecorded",
    techniques: [
      {
        id: "G158",
        description:
          "Providing an alternative for time-based media for audio-only content",
      },
      {
        id: "G159",
        description:
          "Providing an alternative for time-based media for video-only content",
      },
    ],
    examples: [
      { type: "good", description: "Podcast with full transcript available" },
      {
        type: "good",
        description: "Silent video with text description of visual content",
      },
    ],
    commonFails: [
      "Audio content without transcript",
      "Video without audio description or transcript",
    ],
    testingTips: [
      "Check for transcripts near audio/video content",
      "Verify transcript accuracy",
    ],
  },

  "1.2.2": {
    id: "1.2.2",
    title: "Captions (Prerecorded)",
    level: "A",
    principle: "Perceivable",
    guideline: "1.2 Time-based Media",
    description:
      "Captions are provided for all prerecorded audio content in synchronized media.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/captions-prerecorded.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#captions-prerecorded",
    techniques: [
      { id: "G93", description: "Providing open captions" },
      { id: "G87", description: "Providing closed captions" },
      { id: "H95", description: "Using the track element to provide captions" },
    ],
    examples: [
      {
        type: "good",
        code: '<video><track kind="captions" src="captions.vtt" srclang="en"></video>',
        description: "Video with captions track",
      },
    ],
    commonFails: [
      "Videos without captions",
      "Auto-generated captions without review",
    ],
    testingTips: [
      "Turn on captions and verify accuracy",
      "Check that captions include speaker identification",
    ],
  },

  "1.3.1": {
    id: "1.3.1",
    title: "Info and Relationships",
    level: "A",
    principle: "Perceivable",
    guideline: "1.3 Adaptable",
    description:
      "Information, structure, and relationships conveyed through presentation can be programmatically determined.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#info-and-relationships",
    techniques: [
      { id: "H42", description: "Using h1-h6 to identify headings" },
      { id: "H48", description: "Using ol, ul and dl for lists" },
      {
        id: "H51",
        description: "Using table markup to present tabular information",
      },
      {
        id: "H44",
        description:
          "Using label elements to associate text labels with form controls",
      },
    ],
    examples: [
      {
        type: "good",
        code: "<h1>Main Title</h1><h2>Section</h2>",
        description: "Proper heading hierarchy",
      },
      {
        type: "bad",
        code: '<div class="heading">Title</div>',
        description: "Using divs styled as headings",
      },
      {
        type: "good",
        code: '<label for="email">Email:</label><input id="email" type="email">',
        description: "Properly labeled form field",
      },
    ],
    commonFails: [
      "Using visual styling instead of semantic HTML",
      "Data tables without proper headers",
      "Form fields without labels",
    ],
    testingTips: [
      "View page without CSS to check structure",
      "Use heading outline tools",
      "Check form labels with screen reader",
    ],
  },

  "1.3.2": {
    id: "1.3.2",
    title: "Meaningful Sequence",
    level: "A",
    principle: "Perceivable",
    guideline: "1.3 Adaptable",
    description:
      "When the sequence in which content is presented affects its meaning, a correct reading sequence can be programmatically determined.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/meaningful-sequence.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#meaningful-sequence",
    techniques: [
      {
        id: "G57",
        description: "Ordering the content in a meaningful sequence",
      },
      { id: "C27", description: "Making the DOM order match the visual order" },
    ],
    commonFails: [
      "CSS flexbox or grid reordering content",
      "Visual order differs from DOM order",
    ],
    testingTips: [
      "Disable CSS and verify reading order",
      "Tab through page and check order",
    ],
  },

  "1.3.3": {
    id: "1.3.3",
    title: "Sensory Characteristics",
    level: "A",
    principle: "Perceivable",
    guideline: "1.3 Adaptable",
    description:
      "Instructions provided for understanding and operating content do not rely solely on sensory characteristics.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/sensory-characteristics.html",
    howToMeet:
      "https://www.w3.org/WAI/WCAG21/quickref/#sensory-characteristics",
    techniques: [
      {
        id: "G96",
        description:
          "Providing textual identification of items that otherwise rely only on sensory information",
      },
    ],
    examples: [
      { type: "bad", description: "Click the round button on the left" },
      {
        type: "good",
        description: "Click the Submit button (round button on the left)",
      },
    ],
    commonFails: [
      "Instructions that refer only to shape, color, size, or location",
    ],
    testingTips: [
      'Search for words like "above", "below", "red", "green" in instructions',
    ],
  },

  "1.3.4": {
    id: "1.3.4",
    title: "Orientation",
    level: "AA",
    principle: "Perceivable",
    guideline: "1.3 Adaptable",
    description:
      "Content does not restrict its view and operation to a single display orientation unless essential.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/orientation.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#orientation",
    techniques: [],
    commonFails: ["Locking screen to portrait or landscape only"],
    testingTips: ["Test page in both orientations on mobile devices"],
  },

  "1.3.5": {
    id: "1.3.5",
    title: "Identify Input Purpose",
    level: "AA",
    principle: "Perceivable",
    guideline: "1.3 Adaptable",
    description:
      "The purpose of each input field collecting information about the user can be programmatically determined.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/identify-input-purpose.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#identify-input-purpose",
    techniques: [
      { id: "H98", description: "Using HTML 5.2 autocomplete attributes" },
    ],
    examples: [
      {
        type: "good",
        code: '<input type="email" autocomplete="email">',
        description: "Email field with autocomplete",
      },
      {
        type: "good",
        code: '<input type="text" autocomplete="name">',
        description: "Name field with autocomplete",
      },
    ],
    commonFails: ["Personal information fields without autocomplete attribute"],
    testingTips: [
      "Check that form fields have appropriate autocomplete values",
    ],
  },

  "1.4.1": {
    id: "1.4.1",
    title: "Use of Color",
    level: "A",
    principle: "Perceivable",
    guideline: "1.4 Distinguishable",
    description:
      "Color is not used as the only visual means of conveying information.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#use-of-color",
    techniques: [
      {
        id: "G14",
        description:
          "Ensuring that information conveyed by color differences is also available in text",
      },
      { id: "G111", description: "Using color and pattern" },
      {
        id: "G182",
        description:
          "Ensuring additional visual cues when text color differences are used",
      },
    ],
    examples: [
      {
        type: "bad",
        description: "Required fields marked only with red color",
      },
      {
        type: "good",
        description: "Required fields marked with red color AND asterisk (*)",
      },
    ],
    commonFails: [
      "Links distinguished only by color",
      "Error messages indicated only by color",
    ],
    testingTips: ["View page in grayscale", "Use color blindness simulators"],
  },

  "1.4.3": {
    id: "1.4.3",
    title: "Contrast (Minimum)",
    level: "AA",
    principle: "Perceivable",
    guideline: "1.4 Distinguishable",
    description:
      "Text has a contrast ratio of at least 4.5:1 (3:1 for large text).",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#contrast-minimum",
    techniques: [
      {
        id: "G18",
        description:
          "Ensuring that a contrast ratio of at least 4.5:1 exists between text and background",
      },
      {
        id: "G145",
        description:
          "Ensuring that a contrast ratio of at least 3:1 exists for large text",
      },
    ],
    thresholds: {
      normalText: { ratio: "4.5:1", size: "Under 18pt or 14pt bold" },
      largeText: { ratio: "3:1", size: "18pt+ or 14pt+ bold" },
    },
    examples: [
      {
        type: "good",
        description:
          "Black text (#000000) on white background (#FFFFFF) = 21:1",
      },
      {
        type: "bad",
        description: "Light gray text (#999999) on white background = 2.8:1",
      },
    ],
    commonFails: [
      "Light gray text on white backgrounds",
      "Low contrast placeholder text",
    ],
    testingTips: [
      "Use contrast checker tools",
      "Test with low vision simulation",
    ],
  },

  "1.4.4": {
    id: "1.4.4",
    title: "Resize Text",
    level: "AA",
    principle: "Perceivable",
    guideline: "1.4 Distinguishable",
    description:
      "Text can be resized without assistive technology up to 200 percent without loss of content or functionality.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/resize-text.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#resize-text",
    techniques: [
      {
        id: "G142",
        description:
          "Using a technology that has commonly-available user agents that support zoom",
      },
      {
        id: "C28",
        description: "Specifying the size of text containers using em units",
      },
    ],
    commonFails: [
      "Viewport meta tag prevents zooming",
      "Text in images that cannot be resized",
    ],
    testingTips: [
      "Zoom page to 200% and check for content overlap or loss",
      "Check viewport meta tag",
    ],
  },

  "1.4.10": {
    id: "1.4.10",
    title: "Reflow",
    level: "AA",
    principle: "Perceivable",
    guideline: "1.4 Distinguishable",
    description:
      "Content can be presented without loss of information or functionality at 320 CSS pixels width.",
    understanding: "https://www.w3.org/WAI/WCAG21/Understanding/reflow.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#reflow",
    techniques: [
      { id: "C31", description: "Using CSS Flexbox to reflow content" },
      { id: "C32", description: "Using CSS Grid to reflow content" },
    ],
    commonFails: [
      "Horizontal scrolling required at narrow widths",
      "Content truncated or overlapping",
    ],
    testingTips: ["Test at 320px width", "Zoom to 400% on desktop"],
  },

  "1.4.11": {
    id: "1.4.11",
    title: "Non-text Contrast",
    level: "AA",
    principle: "Perceivable",
    guideline: "1.4 Distinguishable",
    description:
      "Visual information required to identify UI components and graphical objects has a contrast ratio of at least 3:1.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#non-text-contrast",
    thresholds: { ratio: "3:1" },
    commonFails: [
      "Form field borders with low contrast",
      "Icon buttons without sufficient contrast",
    ],
    testingTips: [
      "Check contrast of form field boundaries",
      "Verify icon visibility",
    ],
  },

  "1.4.12": {
    id: "1.4.12",
    title: "Text Spacing",
    level: "AA",
    principle: "Perceivable",
    guideline: "1.4 Distinguishable",
    description:
      "No loss of content or functionality occurs when user overrides text spacing styles.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/text-spacing.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#text-spacing",
    thresholds: {
      lineHeight: "1.5x font size",
      paragraphSpacing: "2x font size",
      letterSpacing: "0.12x font size",
      wordSpacing: "0.16x font size",
    },
    commonFails: [
      "Fixed height containers that clip text",
      "Content that breaks with increased spacing",
    ],
    testingTips: [
      "Apply WCAG text spacing bookmarklet and check for content issues",
    ],
  },

  "1.4.13": {
    id: "1.4.13",
    title: "Content on Hover or Focus",
    level: "AA",
    principle: "Perceivable",
    guideline: "1.4 Distinguishable",
    description:
      "Additional content that appears on hover or focus is dismissible, hoverable, and persistent.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/content-on-hover-or-focus.html",
    howToMeet:
      "https://www.w3.org/WAI/WCAG21/quickref/#content-on-hover-or-focus",
    requirements: [
      "Dismissible: Can be closed without moving pointer",
      "Hoverable: Pointer can move to new content",
      "Persistent: Content stays visible until dismissed",
    ],
    commonFails: [
      "Tooltips that disappear when trying to hover over them",
      "No way to dismiss hover content",
    ],
    testingTips: [
      "Test hover content with mouse",
      "Check if Escape key dismisses content",
    ],
  },

  "2.1.1": {
    id: "2.1.1",
    title: "Keyboard",
    level: "A",
    principle: "Operable",
    guideline: "2.1 Keyboard Accessible",
    description:
      "All functionality is available from a keyboard without requiring specific timings.",
    understanding: "https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#keyboard",
    techniques: [
      {
        id: "G202",
        description: "Ensuring keyboard control for all functionality",
      },
      { id: "H91", description: "Using HTML form controls and links" },
    ],
    examples: [
      {
        type: "good",
        code: '<button onclick="submit()">Submit</button>',
        description: "Native button is keyboard accessible",
      },
      {
        type: "bad",
        code: '<div onclick="submit()">Submit</div>',
        description: "Div with click handler not keyboard accessible",
      },
    ],
    commonFails: [
      "Custom controls without keyboard support",
      "Mouse-only interactions",
    ],
    testingTips: [
      "Navigate entire page using only keyboard",
      "Check all interactive elements are reachable",
    ],
  },

  "2.1.2": {
    id: "2.1.2",
    title: "No Keyboard Trap",
    level: "A",
    principle: "Operable",
    guideline: "2.1 Keyboard Accessible",
    description:
      "If keyboard focus can be moved to a component, focus can be moved away using only keyboard.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/no-keyboard-trap.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#no-keyboard-trap",
    commonFails: [
      "Modal dialogs that trap focus incorrectly",
      "Embedded content that captures focus",
    ],
    testingTips: [
      "Tab through all focusable elements",
      "Check modals and embedded content",
    ],
  },

  "2.1.4": {
    id: "2.1.4",
    title: "Character Key Shortcuts",
    level: "A",
    principle: "Operable",
    guideline: "2.1 Keyboard Accessible",
    description:
      "Character key shortcuts can be turned off, remapped, or only active on focus.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/character-key-shortcuts.html",
    howToMeet:
      "https://www.w3.org/WAI/WCAG21/quickref/#character-key-shortcuts",
    commonFails: [
      "Single character shortcuts that interfere with speech input",
    ],
    testingTips: ["Check for keyboard shortcuts using single characters"],
  },

  "2.4.1": {
    id: "2.4.1",
    title: "Bypass Blocks",
    level: "A",
    principle: "Operable",
    guideline: "2.4 Navigable",
    description:
      "A mechanism is available to bypass blocks of content that are repeated on multiple Web pages.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/bypass-blocks.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#bypass-blocks",
    techniques: [
      {
        id: "G1",
        description:
          "Adding a link at the top of each page that goes directly to the main content area",
      },
      {
        id: "G124",
        description:
          "Adding links at the top of the page to each area of the content",
      },
      {
        id: "ARIA11",
        description: "Using ARIA landmarks to identify regions of a page",
      },
    ],
    examples: [
      {
        type: "good",
        code: '<a href="#main" class="skip-link">Skip to main content</a>',
        description: "Skip link",
      },
      {
        type: "good",
        code: '<main id="main">...</main>',
        description: "Main landmark",
      },
    ],
    commonFails: ["No skip links", "No landmark regions"],
    testingTips: [
      "Check for skip link at top of page",
      "Verify landmarks with accessibility tools",
    ],
  },

  "2.4.2": {
    id: "2.4.2",
    title: "Page Titled",
    level: "A",
    principle: "Operable",
    guideline: "2.4 Navigable",
    description: "Web pages have titles that describe topic or purpose.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/page-titled.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#page-titled",
    techniques: [
      { id: "G88", description: "Providing descriptive titles for Web pages" },
      { id: "H25", description: "Providing a title using the title element" },
    ],
    examples: [
      {
        type: "good",
        code: "<title>Contact Us - Company Name</title>",
        description: "Descriptive page title",
      },
      {
        type: "bad",
        code: "<title>Page</title>",
        description: "Non-descriptive title",
      },
    ],
    commonFails: [
      "Missing title element",
      "Same title on all pages",
      "Non-descriptive titles",
    ],
    testingTips: [
      "Check browser tab for page title",
      "Verify title is unique and descriptive",
    ],
  },

  "2.4.3": {
    id: "2.4.3",
    title: "Focus Order",
    level: "A",
    principle: "Operable",
    guideline: "2.4 Navigable",
    description:
      "If a page can be navigated sequentially, focusable components receive focus in a meaningful order.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/focus-order.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#focus-order",
    techniques: [
      {
        id: "G59",
        description:
          "Placing the interactive elements in an order that follows sequences and relationships within the content",
      },
      {
        id: "H4",
        description:
          "Creating a logical tab order through links, form controls, and objects",
      },
    ],
    commonFails: [
      "Positive tabindex values disrupting order",
      "Focus order not matching visual order",
    ],
    testingTips: [
      "Tab through page and verify logical order",
      "Check that focus follows reading order",
    ],
  },

  "2.4.4": {
    id: "2.4.4",
    title: "Link Purpose (In Context)",
    level: "A",
    principle: "Operable",
    guideline: "2.4 Navigable",
    description:
      "The purpose of each link can be determined from the link text alone or from context.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/link-purpose-in-context.html",
    howToMeet:
      "https://www.w3.org/WAI/WCAG21/quickref/#link-purpose-in-context",
    techniques: [
      {
        id: "G91",
        description: "Providing link text that describes the purpose of a link",
      },
      {
        id: "H30",
        description:
          "Providing link text that describes the purpose of a link for anchor elements",
      },
    ],
    examples: [
      {
        type: "good",
        code: '<a href="report.pdf">Download accessibility report (PDF)</a>',
        description: "Descriptive link text",
      },
      {
        type: "bad",
        code: '<a href="report.pdf">Click here</a>',
        description: "Non-descriptive link text",
      },
    ],
    commonFails: [
      'Generic link text like "click here" or "read more"',
      "Links that look like buttons without clear purpose",
    ],
    testingTips: [
      "List all links and check if purpose is clear",
      "Use screen reader to navigate by links",
    ],
  },

  "2.4.6": {
    id: "2.4.6",
    title: "Headings and Labels",
    level: "AA",
    principle: "Operable",
    guideline: "2.4 Navigable",
    description: "Headings and labels describe topic or purpose.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/headings-and-labels.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#headings-and-labels",
    commonFails: [
      "Vague headings",
      "Labels that don't describe the input purpose",
    ],
    testingTips: [
      "Review heading outline",
      "Check all form labels are descriptive",
    ],
  },

  "2.4.7": {
    id: "2.4.7",
    title: "Focus Visible",
    level: "AA",
    principle: "Operable",
    guideline: "2.4 Navigable",
    description:
      "Any keyboard operable user interface has a mode of operation where the keyboard focus indicator is visible.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/focus-visible.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#focus-visible",
    techniques: [
      {
        id: "G149",
        description:
          "Using user interface components that are highlighted by the user agent when they receive focus",
      },
      {
        id: "C15",
        description:
          "Using CSS to change the presentation of a user interface component when it receives focus",
      },
    ],
    examples: [
      {
        type: "good",
        code: ":focus { outline: 2px solid #005fcc; outline-offset: 2px; }",
        description: "Visible focus style",
      },
      {
        type: "bad",
        code: ":focus { outline: none; }",
        description: "Removed focus indicator without alternative",
      },
    ],
    commonFails: [
      "CSS that removes focus outlines",
      "Low contrast focus indicators",
    ],
    testingTips: [
      "Tab through page and check focus visibility",
      "Ensure focus is visible on all elements",
    ],
  },

  "3.1.1": {
    id: "3.1.1",
    title: "Language of Page",
    level: "A",
    principle: "Understandable",
    guideline: "3.1 Readable",
    description:
      "The default human language of each Web page can be programmatically determined.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/language-of-page.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#language-of-page",
    techniques: [
      {
        id: "H57",
        description: "Using the language attribute on the HTML element",
      },
    ],
    examples: [
      {
        type: "good",
        code: '<html lang="en">',
        description: "English page with lang attribute",
      },
      {
        type: "good",
        code: '<html lang="fr">',
        description: "French page with lang attribute",
      },
    ],
    commonFails: [
      "Missing lang attribute on html element",
      "Incorrect language code",
    ],
    testingTips: [
      "Check html element for lang attribute",
      "Verify correct language code",
    ],
  },

  "3.1.2": {
    id: "3.1.2",
    title: "Language of Parts",
    level: "AA",
    principle: "Understandable",
    guideline: "3.1 Readable",
    description:
      "The human language of each passage or phrase can be programmatically determined.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/language-of-parts.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#language-of-parts",
    techniques: [
      {
        id: "H58",
        description:
          "Using language attributes to identify changes in the human language",
      },
    ],
    examples: [
      {
        type: "good",
        code: '<p>The French word <span lang="fr">bonjour</span> means hello.</p>',
        description: "Language change marked",
      },
    ],
    commonFails: ["Foreign language phrases without lang attribute"],
    testingTips: [
      "Check for foreign text in content",
      "Verify lang attributes on language changes",
    ],
  },

  "3.2.1": {
    id: "3.2.1",
    title: "On Focus",
    level: "A",
    principle: "Understandable",
    guideline: "3.2 Predictable",
    description:
      "When any user interface component receives focus, it does not initiate a change of context.",
    understanding: "https://www.w3.org/WAI/WCAG21/Understanding/on-focus.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#on-focus",
    commonFails: [
      "Auto-submitting forms on focus",
      "Opening new windows on focus",
    ],
    testingTips: ["Tab through all elements and check for unexpected changes"],
  },

  "3.2.2": {
    id: "3.2.2",
    title: "On Input",
    level: "A",
    principle: "Understandable",
    guideline: "3.2 Predictable",
    description:
      "Changing the setting of any user interface component does not automatically cause a change of context.",
    understanding: "https://www.w3.org/WAI/WCAG21/Understanding/on-input.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#on-input",
    commonFails: [
      "Select dropdown that auto-navigates",
      "Forms that auto-submit on selection",
    ],
    testingTips: [
      "Test all form controls for unexpected behavior",
      "Check select elements",
    ],
  },

  "3.3.1": {
    id: "3.3.1",
    title: "Error Identification",
    level: "A",
    principle: "Understandable",
    guideline: "3.3 Input Assistance",
    description:
      "If an input error is automatically detected, the item is identified and the error is described in text.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/error-identification.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#error-identification",
    examples: [
      {
        type: "good",
        description:
          'Error message: "Email is required. Please enter your email address."',
      },
      {
        type: "bad",
        description: "Form field highlighted red with no text explanation",
      },
    ],
    commonFails: ["Errors indicated only by color", "Missing error messages"],
    testingTips: [
      "Submit forms with errors and check error messages",
      "Verify errors are announced",
    ],
  },

  "3.3.2": {
    id: "3.3.2",
    title: "Labels or Instructions",
    level: "A",
    principle: "Understandable",
    guideline: "3.3 Input Assistance",
    description:
      "Labels or instructions are provided when content requires user input.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/labels-or-instructions.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#labels-or-instructions",
    techniques: [
      { id: "G131", description: "Providing descriptive labels" },
      {
        id: "H44",
        description:
          "Using label elements to associate text labels with form controls",
      },
    ],
    commonFails: [
      "Form fields without labels",
      "Placeholder text used as only label",
    ],
    testingTips: [
      "Check all form fields have visible labels",
      "Verify labels are associated with inputs",
    ],
  },

  "4.1.1": {
    id: "4.1.1",
    title: "Parsing",
    level: "A",
    principle: "Robust",
    guideline: "4.1 Compatible",
    description:
      "Elements have complete start and end tags, are nested according to specifications, contain no duplicate attributes.",
    understanding: "https://www.w3.org/WAI/WCAG21/Understanding/parsing.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#parsing",
    commonFails: [
      "Duplicate ID attributes",
      "Invalid HTML nesting",
      "Missing closing tags",
    ],
    testingTips: ["Validate HTML", "Check for duplicate IDs"],
  },

  "4.1.2": {
    id: "4.1.2",
    title: "Name, Role, Value",
    level: "A",
    principle: "Robust",
    guideline: "4.1 Compatible",
    description:
      "For all user interface components, the name and role can be programmatically determined; states, properties, and values can be programmatically set.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/name-role-value.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#name-role-value",
    techniques: [
      {
        id: "ARIA16",
        description:
          "Using aria-labelledby to provide a name for user interface controls",
      },
      {
        id: "ARIA14",
        description:
          "Using aria-label to provide an invisible label where a visible label cannot be used",
      },
    ],
    examples: [
      {
        type: "good",
        code: '<button aria-expanded="false">Menu</button>',
        description: "Button with state",
      },
      {
        type: "good",
        code: '<div role="button" tabindex="0">Custom Button</div>',
        description: "Custom control with role",
      },
    ],
    commonFails: [
      "Custom controls without ARIA roles",
      "Missing accessible names",
      "States not updated",
    ],
    testingTips: [
      "Check custom controls with accessibility inspector",
      "Verify ARIA attributes",
    ],
  },

  "4.1.3": {
    id: "4.1.3",
    title: "Status Messages",
    level: "AA",
    principle: "Robust",
    guideline: "4.1 Compatible",
    description:
      "Status messages can be programmatically determined through role or properties so they can be presented without receiving focus.",
    understanding:
      "https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html",
    howToMeet: "https://www.w3.org/WAI/WCAG21/quickref/#status-messages",
    techniques: [
      {
        id: "ARIA22",
        description: "Using role=status to present status messages",
      },
      { id: "ARIA19", description: "Using ARIA role=alert to identify errors" },
    ],
    examples: [
      {
        type: "good",
        code: '<div role="status">3 items added to cart</div>',
        description: "Status update with role",
      },
      {
        type: "good",
        code: '<div role="alert">Error: Please enter valid email</div>',
        description: "Error with alert role",
      },
    ],
    commonFails: ["Dynamic updates not announced", "Missing aria-live regions"],
    testingTips: [
      "Test dynamic content with screen reader",
      "Verify status messages are announced",
    ],
  },
};

/**
 * WCAG Standards Reference Service
 */
class WcagReferenceService {
  constructor() {
    this.criteria = wcagCriteria;
  }

  /**
   * Get all criteria
   */
  getAllCriteria() {
    return Object.values(this.criteria);
  }

  /**
   * Get criterion by ID
   */
  getCriterion(id) {
    return this.criteria[id] || null;
  }

  /**
   * Get criteria by level
   */
  getCriteriaByLevel(level) {
    return Object.values(this.criteria).filter((c) => c.level === level);
  }

  /**
   * Get criteria by principle
   */
  getCriteriaByPrinciple(principle) {
    return Object.values(this.criteria).filter(
      (c) => c.principle.toLowerCase() === principle.toLowerCase()
    );
  }

  /**
   * Search criteria
   */
  searchCriteria(query) {
    const lowerQuery = query.toLowerCase();
    return Object.values(this.criteria).filter(
      (c) =>
        c.title.toLowerCase().includes(lowerQuery) ||
        c.description.toLowerCase().includes(lowerQuery) ||
        c.id.includes(lowerQuery)
    );
  }

  /**
   * Get quick reference
   */
  getQuickReference() {
    const principles = {
      perceivable: { title: "Perceivable", criteria: [] },
      operable: { title: "Operable", criteria: [] },
      understandable: { title: "Understandable", criteria: [] },
      robust: { title: "Robust", criteria: [] },
    };

    Object.values(this.criteria).forEach((c) => {
      const key = c.principle.toLowerCase();
      if (principles[key]) {
        principles[key].criteria.push({
          id: c.id,
          title: c.title,
          level: c.level,
        });
      }
    });

    return principles;
  }

  /**
   * Get criteria statistics
   */
  getStatistics() {
    const all = Object.values(this.criteria);
    return {
      total: all.length,
      byLevel: {
        A: all.filter((c) => c.level === "A").length,
        AA: all.filter((c) => c.level === "AA").length,
        AAA: all.filter((c) => c.level === "AAA").length,
      },
      byPrinciple: {
        perceivable: all.filter((c) => c.principle === "Perceivable").length,
        operable: all.filter((c) => c.principle === "Operable").length,
        understandable: all.filter((c) => c.principle === "Understandable")
          .length,
        robust: all.filter((c) => c.principle === "Robust").length,
      },
    };
  }
}

module.exports = new WcagReferenceService();

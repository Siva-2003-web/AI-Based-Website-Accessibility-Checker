# Test Pages for Accessibility Auditing

## Local Test Page

**File:** `accessibility-issues-demo.html`

This page contains multiple accessibility violations across different categories:

### Issues Included:

1. **Color Contrast** (WCAG 1.4.3)

   - White/light gray text on white backgrounds
   - Gray text with insufficient contrast ratios

2. **Images** (WCAG 1.1.1)

   - Multiple images without alt attributes
   - Decorative images not marked properly

3. **Heading Hierarchy** (WCAG 2.4.6)

   - Missing h1
   - Skipped heading levels (h3, then h5)
   - Empty headings

4. **Forms** (WCAG 1.3.1, 4.1.2)

   - Input fields without labels
   - Buttons without accessible names
   - Select without labels

5. **Keyboard & Focus** (WCAG 2.1.1)

   - Clickable divs without keyboard access
   - Missing focus indicators
   - Hidden focusable elements

6. **ARIA Issues** (WCAG 4.1.2)

   - Improper role usage
   - Invalid aria-labelledby references
   - Missing required ARIA attributes

7. **Semantic HTML** (WCAG 1.3.1)

   - Missing landmarks (header, main, footer)
   - Improper list structures
   - Tables without proper headers

8. **Links** (WCAG 2.4.4)

   - Non-descriptive link text ("click here", "read more")
   - Empty links

9. **Multimedia** (WCAG 1.2.2)

   - Video without captions
   - Audio without transcripts

10. **General Issues**
    - Duplicate IDs
    - Empty elements
    - Missing form validation

## How to Test

### Option 1: Upload File

1. Start the backend: `cd backend && npm run dev`
2. Start the frontend: `cd frontend && npm run dev`
3. Open http://localhost:5173
4. Click "Upload HTML File"
5. Select `test-pages/accessibility-issues-demo.html`
6. Click "Start Audit"

### Option 2: Test Real Websites

Some websites known to have accessibility issues you can test:

**High Issue Count:**

- http://www.lingscars.com (very busy design, many issues)
- http://www.arngren.net (cluttered, poor structure)
- http://www.dokimos.org/ajff/ (old design, multiple violations)

**Moderate Issues:**

- Many government websites (varying compliance)
- Small business sites
- Personal blogs without accessibility focus

**Known Accessible Sites (for comparison):**

- https://www.gov.uk (good accessibility)
- https://www.bbc.co.uk (generally compliant)
- https://www.apple.com/accessibility/ (good practices)

## Expected Results from Demo Page

The audit should find approximately:

- **20-30+ color contrast issues**
- **10+ missing alt text issues**
- **5+ ARIA violations**
- **5+ keyboard navigation issues**
- **5+ form/label issues**
- **Multiple heading hierarchy problems**
- **Several semantic HTML issues**

Overall score expected: **30-50/100** (failing)

## Tips

1. The demo page is designed to trigger most analyzers
2. Real websites typically have 5-20 issues
3. A score below 70 indicates significant accessibility problems
4. Pay attention to the warnings banner if some checks fail

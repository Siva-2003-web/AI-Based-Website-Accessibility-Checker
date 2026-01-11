const puppeteer = require("puppeteer");

/**
 * Keyboard Navigation Analyzer Service
 * Tests keyboard accessibility including tab navigation, focus traps, and skip links
 */
class KeyboardNavigationAnalyzer {
  constructor() {
    this.browser = null;
    this.maxTabStops = 100; // Limit to prevent infinite loops
  }

  /**
   * Initialize browser
   */
  async initBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: "new",
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });
    }
    return this.browser;
  }

  /**
   * Close browser
   */
  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  /**
   * Analyze keyboard navigation for a URL
   */
  async analyzeUrl(url, options = {}) {
    const browser = await this.initBrowser();
    const page = await browser.newPage();

    try {
      await page.goto(url, {
        waitUntil: "networkidle2",
        timeout: options.timeout || 30000,
      });

      try {
        await page.evaluate(
          () => new Promise((resolve) => setTimeout(resolve, 1000))
        );
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
      }

      return await this.analyzePage(page);
    } finally {
      await page.close();
    }
  }

  /**
   * Analyze keyboard navigation for HTML content
   */
  async analyzeHtml(html, options = {}) {
    const browser = await this.initBrowser();
    const page = await browser.newPage();

    try {
      await page.setContent(html, {
        waitUntil: "networkidle0",
      });

      return await this.analyzePage(page);
    } finally {
      await page.close();
    }
  }

  /**
   * Analyze keyboard navigation on page
   */
  async analyzePage(page) {
    const issues = [];
    const warnings = [];

    // Get all focusable elements first
    const focusableElements = await this.getFocusableElements(page);

    // Test tab navigation
    const tabNavigation = await this.testTabNavigation(page);
    issues.push(...tabNavigation.issues);
    warnings.push(...tabNavigation.warnings);

    // Check for skip links
    const skipLinkAnalysis = await this.analyzeSkipLinks(page);
    issues.push(...skipLinkAnalysis.issues);
    warnings.push(...skipLinkAnalysis.warnings);

    // Check focus indicators
    const focusIndicators = await this.checkFocusIndicators(page);
    issues.push(...focusIndicators.issues);
    warnings.push(...focusIndicators.warnings);

    // Check for keyboard traps
    const keyboardTraps = await this.detectKeyboardTraps(
      page,
      tabNavigation.tabOrder
    );
    issues.push(...keyboardTraps.issues);

    // Check focusable elements for proper roles
    const roleAnalysis = await this.analyzeElementRoles(
      page,
      focusableElements
    );
    issues.push(...roleAnalysis.issues);
    warnings.push(...roleAnalysis.warnings);

    // Check tab order logic
    const tabOrderAnalysis = this.analyzeTabOrder(
      tabNavigation.tabOrder,
      focusableElements
    );
    issues.push(...tabOrderAnalysis.issues);
    warnings.push(...tabOrderAnalysis.warnings);

    return {
      focusableElements,
      tabOrder: tabNavigation.tabOrder,
      skipLinks: skipLinkAnalysis.skipLinks,
      focusIndicators: focusIndicators.results,
      issues,
      warnings,
      summary: this.generateSummary({
        focusableElements,
        tabNavigation,
        skipLinkAnalysis,
        focusIndicators,
        keyboardTraps,
        issues,
        warnings,
      }),
      score: this.calculateScore(issues, warnings),
    };
  }

  /**
   * Get all focusable elements
   */
  async getFocusableElements(page) {
    try {
      return await page.evaluate(() => {
        const focusableSelectors = [
          "a[href]",
          "button:not([disabled])",
          'input:not([disabled]):not([type="hidden"])',
          "select:not([disabled])",
          "textarea:not([disabled])",
          '[tabindex]:not([tabindex="-1"])',
          '[contenteditable="true"]',
          "audio[controls]",
          "video[controls]",
          "details",
          "summary",
          '[role="button"]',
          '[role="link"]',
          '[role="checkbox"]',
          '[role="radio"]',
          '[role="textbox"]',
          '[role="combobox"]',
          '[role="listbox"]',
          '[role="menu"]',
          '[role="menuitem"]',
          '[role="tab"]',
          '[role="slider"]',
        ];

        const elements = document.querySelectorAll(
          focusableSelectors.join(",")
        );
        const results = [];

        elements.forEach((el, index) => {
          const rect = el.getBoundingClientRect();
          const style = window.getComputedStyle(el);

          // Skip hidden elements
          if (
            style.display === "none" ||
            style.visibility === "hidden" ||
            parseFloat(style.opacity) === 0 ||
            rect.width === 0 ||
            rect.height === 0
          ) {
            return;
          }

          results.push({
            tagName: el.tagName.toLowerCase(),
            type: el.type || null,
            text: (el.textContent || el.value || el.placeholder || "")
              .trim()
              .substring(0, 50),
            ariaLabel: el.getAttribute("aria-label"),
            role: el.getAttribute("role"),
            tabIndex: el.tabIndex,
            id: el.id || null,
            className: el.className || null,
            href: el.href || null,
            position: {
              top: rect.top,
              left: rect.left,
              bottom: rect.bottom,
              right: rect.right,
            },
            isInViewport:
              rect.top >= 0 &&
              rect.left >= 0 &&
              rect.bottom <= window.innerHeight &&
              rect.right <= window.innerWidth,
          });
        });

        return results;
      });
    } catch (err) {
      if (!err.message.includes("Execution context was destroyed")) throw err;
      return [];
    }
  }

  /**
   * Test tab navigation
   */
  async testTabNavigation(page) {
    const tabOrder = [];
    const issues = [];
    const warnings = [];
    const visited = new Set();
    let tabCount = 0;
    let loopDetected = false;

    // Focus at the start of the document
    try {
      await page.evaluate(() => {
        document.body.focus();
      });
    } catch (err) {
      if (!err.message.includes("Execution context was destroyed")) throw err;
    }

    // Tab through the page
    while (tabCount < this.maxTabStops) {
      try {
        await page.keyboard.press("Tab");
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
        break;
      }
      tabCount++;

      let focusedElement = null;
      try {
        focusedElement = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;

          const rect = el.getBoundingClientRect();

          return {
            tagName: el.tagName.toLowerCase(),
            type: el.type || null,
            text: (el.textContent || el.value || el.placeholder || "")
              .trim()
              .substring(0, 50),
            ariaLabel: el.getAttribute("aria-label"),
            role: el.getAttribute("role"),
            tabIndex: el.tabIndex,
            id: el.id || null,
            className: (el.className || "").toString().substring(0, 50),
            href: el.href || null,
            outline: window.getComputedStyle(el).outline,
            outlineOffset: window.getComputedStyle(el).outlineOffset,
            isVisible: rect.width > 0 && rect.height > 0,
            position: {
              top: rect.top,
              left: rect.left,
            },
          };
        });
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
        break;
      }

      if (!focusedElement) {
        // Might have looped back to body
        break;
      }

      // Create unique identifier for element
      const elementId = `${focusedElement.tagName}-${
        focusedElement.id || focusedElement.className || tabCount
      }`;

      // Check for loops (same element focused twice)
      if (visited.has(elementId) && tabCount > 3) {
        loopDetected = true;
        break;
      }

      visited.add(elementId);
      tabOrder.push({
        order: tabCount,
        ...focusedElement,
      });

      // Check for issues with this element
      if (!focusedElement.isVisible) {
        issues.push({
          ruleId: "focus-invisible",
          type: "error",
          impact: "serious",
          category: "keyboard",
          title: "Focus moves to invisible element",
          description: `Tab stop #${tabCount} focuses an element that is not visible`,
          element: focusedElement.tagName,
          recommendation:
            "Ensure all focusable elements are visible or remove them from tab order",
          wcagCriteria: "2.4.3",
          wcagLevel: "A",
        });
      }
    }

    // Check if tab order completed or hit limit
    if (tabCount >= this.maxTabStops && !loopDetected) {
      warnings.push({
        ruleId: "excessive-tab-stops",
        type: "warning",
        impact: "moderate",
        category: "keyboard",
        title: "Very large number of tab stops",
        description: `Page has ${tabCount}+ focusable elements`,
        recommendation:
          "Consider using skip links or reducing the number of focusable elements",
      });
    }

    return {
      tabOrder,
      totalStops: tabCount,
      loopDetected,
      issues,
      warnings,
    };
  }

  /**
   * Analyze skip links
   */
  async analyzeSkipLinks(page) {
    let skipLinks = [];
    try {
      skipLinks = await page.evaluate(() => {
        const results = [];
        const links = document.querySelectorAll('a[href^="#"]');

        links.forEach((link) => {
          const text = link.textContent.toLowerCase().trim();
          const href = link.getAttribute("href");
          const rect = link.getBoundingClientRect();
          const style = window.getComputedStyle(link);

          // Check if it's likely a skip link
          const isSkipLink =
            text.includes("skip") ||
            text.includes("main") ||
            text.includes("content") ||
            text.includes("navigation");

          if (
            isSkipLink ||
            href === "#main" ||
            href === "#content" ||
            href === "#maincontent"
          ) {
            // Check if target exists
            const targetId = href.substring(1);
            const target = document.getElementById(targetId);

            results.push({
              text: link.textContent.trim(),
              href,
              targetExists: !!target,
              targetTag: target ? target.tagName.toLowerCase() : null,
              isVisible: rect.width > 0 && style.display !== "none",
              appearsOnFocus:
                style.position === "absolute" &&
                (rect.top < 0 ||
                  rect.left < 0 ||
                  style.clip === "rect(0px, 0px, 0px, 0px)"),
            });
          }
        });

        return results;
      });
    } catch (err) {
      if (!err.message.includes("Execution context was destroyed")) throw err;
      skipLinks = [];
    }

    const issues = [];
    const warnings = [];

    // Check for skip link presence
    if (skipLinks.length === 0) {
      warnings.push({
        ruleId: "skip-link-missing",
        type: "warning",
        impact: "moderate",
        category: "keyboard",
        title: "No skip link found",
        description: "Page does not appear to have a skip link",
        recommendation:
          'Add a "Skip to main content" link at the beginning of the page',
        wcagCriteria: "2.4.1",
        wcagLevel: "A",
      });
    }

    // Check each skip link
    skipLinks.forEach((link) => {
      if (!link.targetExists) {
        issues.push({
          ruleId: "skip-link-broken",
          type: "error",
          impact: "serious",
          category: "keyboard",
          title: "Skip link target does not exist",
          description: `Skip link "${link.text}" points to ${link.href} which doesn't exist`,
          recommendation:
            "Ensure the skip link target element exists and has the correct ID",
          wcagCriteria: "2.4.1",
          wcagLevel: "A",
        });
      }
    });

    return {
      skipLinks,
      hasSkipLink: skipLinks.length > 0,
      issues,
      warnings,
    };
  }

  /**
   * Check focus indicators
   */
  async checkFocusIndicators(page) {
    const results = [];
    const issues = [];
    const warnings = [];

    // Get focusable elements
    let focusableElements = [];
    try {
      focusableElements = await page.evaluate(() => {
        return Array.from(
          document.querySelectorAll(
            'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        )
          .slice(0, 20)
          .map((el) => ({
            tagName: el.tagName.toLowerCase(),
            id: el.id,
            className: el.className?.toString().substring(0, 30),
          }));
      });
    } catch (err) {
      if (!err.message.includes("Execution context was destroyed")) throw err;
    }

    // Test focus indicator for each element
    for (let i = 0; i < Math.min(focusableElements.length, 10); i++) {
      const element = focusableElements[i];

      // Get styles before focus
      let beforeFocus = null;
      try {
        beforeFocus = await page.evaluate(
          (selector) => {
            const el = document.querySelector(selector);
            if (!el) return null;

            const style = window.getComputedStyle(el);
            return {
              outline: style.outline,
              outlineColor: style.outlineColor,
              outlineWidth: style.outlineWidth,
              outlineStyle: style.outlineStyle,
              boxShadow: style.boxShadow,
              border: style.border,
              backgroundColor: style.backgroundColor,
            };
          },
          element.id ? `#${element.id}` : element.tagName
        );
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
        continue;
      }

      if (!beforeFocus) continue;

      // Focus the element
      try {
        await page.evaluate(
          (selector) => {
            const el = document.querySelector(selector);
            if (el) el.focus();
          },
          element.id ? `#${element.id}` : element.tagName
        );
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
        continue;
      }

      // Get styles after focus
      let afterFocus = null;
      try {
        afterFocus = await page.evaluate(
          (selector) => {
            const el = document.querySelector(selector);
            if (!el) return null;

            const style = window.getComputedStyle(el);
            return {
              outline: style.outline,
              outlineColor: style.outlineColor,
              outlineWidth: style.outlineWidth,
              outlineStyle: style.outlineStyle,
              boxShadow: style.boxShadow,
              border: style.border,
              backgroundColor: style.backgroundColor,
            };
          },
          element.id ? `#${element.id}` : element.tagName
        );
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
        continue;
      }

      if (!afterFocus) continue;

      // Check for visible focus indicator
      const hasOutlineChange =
        beforeFocus.outline !== afterFocus.outline ||
        beforeFocus.outlineWidth !== afterFocus.outlineWidth;
      const hasBoxShadowChange = beforeFocus.boxShadow !== afterFocus.boxShadow;
      const hasBorderChange = beforeFocus.border !== afterFocus.border;
      const hasBackgroundChange =
        beforeFocus.backgroundColor !== afterFocus.backgroundColor;

      const hasFocusIndicator =
        hasOutlineChange ||
        hasBoxShadowChange ||
        hasBorderChange ||
        hasBackgroundChange;

      // Check if outline is explicitly removed
      const outlineRemoved =
        afterFocus.outlineStyle === "none" && afterFocus.outlineWidth === "0px";

      results.push({
        element: element.tagName,
        id: element.id,
        hasFocusIndicator,
        outlineRemoved,
        focusStyles: {
          outline: afterFocus.outline,
          boxShadow: afterFocus.boxShadow,
        },
      });

      if (!hasFocusIndicator && outlineRemoved) {
        issues.push({
          ruleId: "focus-indicator-missing",
          type: "error",
          impact: "serious",
          category: "keyboard",
          title: "Focus indicator removed",
          description: `${element.tagName}${
            element.id ? "#" + element.id : ""
          } has outline:none without an alternative focus indicator`,
          element: element.tagName,
          selector: element.id ? `#${element.id}` : element.tagName,
          recommendation:
            "Provide a visible focus indicator using outline, box-shadow, or border",
          wcagCriteria: "2.4.7",
          wcagLevel: "AA",
        });
      } else if (!hasFocusIndicator) {
        warnings.push({
          ruleId: "focus-indicator-weak",
          type: "warning",
          impact: "moderate",
          category: "keyboard",
          title: "Focus indicator may not be visible",
          description: `${element.tagName} does not have an enhanced focus indicator`,
          recommendation: "Consider adding a more visible focus indicator",
        });
      }
    }

    return {
      results,
      elementsChecked: results.length,
      missingIndicators: results.filter((r) => !r.hasFocusIndicator).length,
      issues,
      warnings,
    };
  }

  /**
   * Detect keyboard traps
   */
  async detectKeyboardTraps(page, tabOrder) {
    const issues = [];

    // Check for potential modal/dialog traps
    let modalElements = [];
    try {
      modalElements = await page.evaluate(() => {
        return Array.from(
          document.querySelectorAll(
            '[role="dialog"], [role="alertdialog"], .modal, .dialog, [aria-modal="true"]'
          )
        ).map((el) => ({
          role: el.getAttribute("role"),
          ariaModal: el.getAttribute("aria-modal"),
          isVisible: window.getComputedStyle(el).display !== "none",
        }));
      });
    } catch (err) {
      if (!err.message.includes("Execution context was destroyed")) throw err;
    }

    // Check for elements with tabindex that might trap focus
    let potentialTraps = [];
    try {
      potentialTraps = await page.evaluate(() => {
        const traps = [];

        // Check for videos, iframes that might trap focus
        document
          .querySelectorAll('iframe, video, audio, [contenteditable="true"]')
          .forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              traps.push({
                type: el.tagName.toLowerCase(),
                src: el.src?.substring(0, 50) || "",
                hasTabindex: el.hasAttribute("tabindex"),
              });
            }
          });

        return traps;
      });
    } catch (err) {
      if (!err.message.includes("Execution context was destroyed")) throw err;
    }

    // Analyze tab order for repeated elements (indication of loop/trap)
    if (tabOrder.length > 5) {
      const elementCounts = new Map();

      tabOrder.forEach((item) => {
        const key = `${item.tagName}-${item.id || item.text?.substring(0, 20)}`;
        elementCounts.set(key, (elementCounts.get(key) || 0) + 1);
      });

      for (const [element, count] of elementCounts) {
        if (count > 2) {
          issues.push({
            ruleId: "potential-keyboard-trap",
            type: "error",
            impact: "critical",
            category: "keyboard",
            title: "Potential keyboard trap detected",
            description: `Element "${element}" appears ${count} times in tab order, indicating a possible keyboard trap`,
            recommendation:
              "Ensure users can navigate away from all elements using keyboard only",
            wcagCriteria: "2.1.2",
            wcagLevel: "A",
          });
        }
      }
    }

    // Check for modals that might not properly trap focus
    modalElements
      .filter((m) => m.isVisible)
      .forEach((modal) => {
        if (!modal.ariaModal) {
          issues.push({
            ruleId: "modal-focus-trap",
            type: "error",
            impact: "serious",
            category: "keyboard",
            title: "Modal may not properly manage focus",
            description:
              'Modal dialog without aria-modal="true" may not properly trap focus',
            recommendation:
              'Add aria-modal="true" and ensure focus is trapped within modal',
            wcagCriteria: "2.1.2",
            wcagLevel: "A",
          });
        }
      });

    return {
      potentialTraps,
      issues,
    };
  }

  /**
   * Analyze element roles
   */
  async analyzeElementRoles(page, focusableElements) {
    const issues = [];
    const warnings = [];

    focusableElements.forEach((element) => {
      // Check for div/span with click handlers that should be buttons
      if (
        (element.tagName === "div" || element.tagName === "span") &&
        !element.role &&
        element.tabIndex >= 0
      ) {
        warnings.push({
          ruleId: "interactive-role-missing",
          type: "warning",
          impact: "serious",
          category: "keyboard",
          title: "Interactive element missing role",
          description: `${element.tagName} with tabindex should have an appropriate role (e.g., role="button")`,
          element: element.tagName,
          text: element.text,
          recommendation: 'Add role="button" or use a native <button> element',
        });
      }

      // Check for links used as buttons
      if (
        element.tagName === "a" &&
        (element.href === "#" ||
          element.href === "javascript:void(0)" ||
          !element.href)
      ) {
        warnings.push({
          ruleId: "link-as-button",
          type: "warning",
          impact: "moderate",
          category: "keyboard",
          title: "Link used as button",
          description: 'Link with href="#" is likely acting as a button',
          element: element.text,
          recommendation:
            "Use <button> element for actions that don't navigate to a new page",
        });
      }
    });

    return { issues, warnings };
  }

  /**
   * Analyze tab order logic
   */
  analyzeTabOrder(tabOrder, focusableElements) {
    const issues = [];
    const warnings = [];

    // Check for positive tabindex values
    const positiveTabindex = tabOrder.filter((item) => item.tabIndex > 0);
    if (positiveTabindex.length > 0) {
      issues.push({
        ruleId: "positive-tabindex",
        type: "error",
        impact: "moderate",
        category: "keyboard",
        title: "Positive tabindex values found",
        description: `${positiveTabindex.length} element(s) have positive tabindex values which disrupt natural tab order`,
        elements: positiveTabindex.slice(0, 5).map((e) => e.tagName),
        recommendation:
          'Remove positive tabindex values. Use tabindex="0" to add to natural order or "-1" to remove.',
        wcagCriteria: "2.4.3",
        wcagLevel: "A",
      });
    }

    // Check visual order vs tab order
    if (tabOrder.length > 2) {
      let outOfOrderCount = 0;

      for (let i = 1; i < tabOrder.length; i++) {
        const prev = tabOrder[i - 1];
        const curr = tabOrder[i];

        // Check if tab order follows visual left-to-right, top-to-bottom
        if (prev.position && curr.position) {
          const prevRow = Math.floor(prev.position.top / 50);
          const currRow = Math.floor(curr.position.top / 50);

          if (currRow < prevRow - 1) {
            outOfOrderCount++;
          }
        }
      }

      if (outOfOrderCount > 3) {
        warnings.push({
          ruleId: "tab-order-visual-mismatch",
          type: "warning",
          impact: "moderate",
          category: "keyboard",
          title: "Tab order may not match visual order",
          description:
            "Focus order does not appear to follow the visual layout",
          recommendation:
            "Ensure tab order follows the visual reading order of the page",
          wcagCriteria: "2.4.3",
          wcagLevel: "A",
        });
      }
    }

    return { issues, warnings };
  }

  /**
   * Generate summary
   */
  generateSummary(data) {
    return {
      totalFocusableElements: data.focusableElements.length,
      totalTabStops: data.tabNavigation.totalStops,
      hasSkipLink: data.skipLinkAnalysis.hasSkipLink,
      skipLinksCount: data.skipLinkAnalysis.skipLinks.length,
      focusIndicatorIssues: data.focusIndicators.missingIndicators,
      keyboardTraps: data.keyboardTraps.potentialTraps.length,
      totalIssues: data.issues.length,
      totalWarnings: data.warnings.length,
      criticalIssues: data.issues.filter((i) => i.impact === "critical").length,
      seriousIssues: data.issues.filter((i) => i.impact === "serious").length,
    };
  }

  /**
   * Calculate score
   */
  calculateScore(issues, warnings) {
    let score = 100;

    issues.forEach((issue) => {
      switch (issue.impact) {
        case "critical":
          score -= 20;
          break;
        case "serious":
          score -= 10;
          break;
        case "moderate":
          score -= 5;
          break;
        case "minor":
          score -= 2;
          break;
      }
    });

    warnings.forEach(() => {
      score -= 2;
    });

    return Math.max(0, score);
  }
}

module.exports = new KeyboardNavigationAnalyzer();

const puppeteer = require("puppeteer");
const cheerio = require("cheerio");

/**
 * Color Contrast Analyzer Service
 * Analyzes color combinations and contrast ratios for WCAG compliance
 */
class ColorContrastAnalyzer {
  constructor() {
    this.browser = null;

    // WCAG contrast thresholds
    this.thresholds = {
      normalTextAA: 4.5,
      largeTextAA: 3,
      normalTextAAA: 7,
      largeTextAAA: 4.5,
      uiComponents: 3,
      graphicalObjects: 3,
    };

    // Large text definition: 18pt (24px) or 14pt bold (18.66px bold)
    this.largeTextThresholds = {
      normalSize: 24,
      boldSize: 18.66,
    };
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
   * Analyze color contrast for a URL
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
   * Analyze color contrast for HTML content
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
   * Analyze page for color contrast issues
   */
  async analyzePage(page) {
    // Extract color information from page
    let colorData = [];
    try {
      colorData = await page.evaluate(() => {
        const results = [];
        const processedElements = new Set();

        // Text elements to check
        const textElements = document.querySelectorAll(
          "p, span, a, h1, h2, h3, h4, h5, h6, li, td, th, label, button, " +
            'input[type="text"], input[type="email"], input[type="password"], ' +
            "textarea, select, strong, em, b, i, div, article, section"
        );

        textElements.forEach((element) => {
          // Skip if already processed or hidden
          if (processedElements.has(element)) return;
          if (element.offsetWidth === 0 || element.offsetHeight === 0) return;

          const style = window.getComputedStyle(element);

          // Skip if element or its text is hidden
          if (style.visibility === "hidden" || style.display === "none") return;
          if (parseFloat(style.opacity) < 0.1) return;

          // Get text content (excluding children's text for accurate element-level analysis)
          const text = element.childNodes[0]?.nodeValue?.trim();
          if (!text || text.length === 0) return;

          // Get colors
          const color = style.color;
          const backgroundColor = style.backgroundColor;
          const fontSize = parseFloat(style.fontSize);
          const fontWeight = parseInt(style.fontWeight) || 400;

          // Get actual background color (traverse up the DOM if transparent)
          let effectiveBgColor = backgroundColor;
          let parentElement = element.parentElement;

          while (
            parentElement &&
            (effectiveBgColor === "rgba(0, 0, 0, 0)" ||
              effectiveBgColor === "transparent")
          ) {
            const parentStyle = window.getComputedStyle(parentElement);
            effectiveBgColor = parentStyle.backgroundColor;
            parentElement = parentElement.parentElement;
          }

          // Default to white if still transparent
          if (
            effectiveBgColor === "rgba(0, 0, 0, 0)" ||
            effectiveBgColor === "transparent"
          ) {
            effectiveBgColor = "rgb(255, 255, 255)";
          }

          results.push({
            tagName: element.tagName.toLowerCase(),
            text: text.substring(0, 50),
            color,
            backgroundColor: effectiveBgColor,
            fontSize,
            fontWeight,
            selector: element.id
              ? `#${element.id}`
              : element.className
              ? `.${element.className.split(" ")[0]}`
              : element.tagName.toLowerCase(),
            rect: element.getBoundingClientRect(),
          });

          processedElements.add(element);
        });

        // Also check interactive elements
        const interactiveElements = document.querySelectorAll(
          'a, button, input, select, textarea, [role="button"], [tabindex]'
        );

        interactiveElements.forEach((element) => {
          if (processedElements.has(element)) return;
          if (element.offsetWidth === 0 || element.offsetHeight === 0) return;

          const style = window.getComputedStyle(element);

          // Get border and outline colors for focus indicators
          const borderColor = style.borderColor;
          const outlineColor = style.outlineColor;
          const backgroundColor = style.backgroundColor;

          // Get effective background
          let effectiveBgColor = backgroundColor;
          let parentElement = element.parentElement;

          while (
            parentElement &&
            (effectiveBgColor === "rgba(0, 0, 0, 0)" ||
              effectiveBgColor === "transparent")
          ) {
            const parentStyle = window.getComputedStyle(parentElement);
            effectiveBgColor = parentStyle.backgroundColor;
            parentElement = parentElement.parentElement;
          }

          if (
            effectiveBgColor === "rgba(0, 0, 0, 0)" ||
            effectiveBgColor === "transparent"
          ) {
            effectiveBgColor = "rgb(255, 255, 255)";
          }

          results.push({
            tagName: element.tagName.toLowerCase(),
            isInteractive: true,
            text: element.textContent?.trim().substring(0, 50) || "",
            color: style.color,
            backgroundColor: effectiveBgColor,
            borderColor,
            outlineColor,
            fontSize: parseFloat(style.fontSize),
            fontWeight: parseInt(style.fontWeight) || 400,
            selector: element.id
              ? `#${element.id}`
              : element.className
              ? `.${element.className.split(" ")[0]}`
              : element.tagName.toLowerCase(),
          });
        });

        return results;
      });
    } catch (err) {
      // Handle Execution context was destroyed or other evaluation errors
      if (err.message.includes("Execution context was destroyed")) {
        console.warn(
          "Page context was destroyed during color analysis, continuing with empty data"
        );
        colorData = [];
      } else {
        console.error("Error analyzing page colors:", err);
        colorData = [];
      }
    }

    // Analyze each element
    return this.analyzeColorData(colorData);
  }

  /**
   * Analyze color data for contrast issues
   */
  analyzeColorData(colorData) {
    const issues = [];
    const warnings = [];
    const passed = [];
    const colorPairs = [];

    colorData.forEach((element, index) => {
      const { color, backgroundColor, fontSize, fontWeight, isInteractive } =
        element;

      // Parse colors
      const fgRgb = this.parseColor(color);
      const bgRgb = this.parseColor(backgroundColor);

      if (!fgRgb || !bgRgb) return;

      // Calculate contrast ratio
      const contrastRatio = this.calculateContrastRatio(fgRgb, bgRgb);

      // Determine if large text
      const isLargeText =
        fontSize >= this.largeTextThresholds.normalSize ||
        (fontSize >= this.largeTextThresholds.boldSize && fontWeight >= 700);

      // Check against WCAG thresholds
      const requiredAA = isLargeText
        ? this.thresholds.largeTextAA
        : this.thresholds.normalTextAA;
      const requiredAAA = isLargeText
        ? this.thresholds.largeTextAAA
        : this.thresholds.normalTextAAA;

      const passesAA = contrastRatio >= requiredAA;
      const passesAAA = contrastRatio >= requiredAAA;

      // Create color pair record
      const colorPair = {
        foreground: color,
        background: backgroundColor,
        foregroundRgb: fgRgb,
        backgroundRgb: bgRgb,
        contrastRatio: Math.round(contrastRatio * 100) / 100,
        isLargeText,
        fontSize,
        fontWeight,
        passesAA,
        passesAAA,
        requiredAA,
        requiredAAA,
        element: element.tagName,
        text: element.text,
        selector: element.selector,
      };

      colorPairs.push(colorPair);

      // Generate issues/warnings
      if (!passesAA) {
        issues.push({
          id: `contrast-${index}`,
          ruleId: "color-contrast",
          type: "error",
          impact: "serious",
          category: "perceivable",
          title: "Color contrast is insufficient",
          description: `Contrast ratio ${
            colorPair.contrastRatio
          }:1 is below the required ${requiredAA}:1 for ${
            isLargeText ? "large" : "normal"
          } text`,
          element: `<${element.tagName}>${element.text}</...>`,
          selector: element.selector,
          foreground: color,
          background: backgroundColor,
          contrastRatio: colorPair.contrastRatio,
          required: requiredAA,
          recommendation: `Increase contrast to at least ${requiredAA}:1`,
          suggestedColors: this.suggestAccessibleColors(
            fgRgb,
            bgRgb,
            requiredAA
          ),
          wcagCriteria: "1.4.3",
          wcagLevel: "AA",
        });
      } else if (!passesAAA) {
        warnings.push({
          ruleId: "color-contrast-enhanced",
          type: "warning",
          impact: "minor",
          category: "perceivable",
          title: "Color contrast could be improved (AAA)",
          description: `Contrast ratio ${colorPair.contrastRatio}:1 meets AA but not AAA requirements`,
          element: `<${element.tagName}>${element.text}</...>`,
          foreground: color,
          background: backgroundColor,
          contrastRatio: colorPair.contrastRatio,
          required: requiredAAA,
          wcagCriteria: "1.4.6",
          wcagLevel: "AAA",
        });
      } else {
        passed.push({
          element: element.tagName,
          text: element.text,
          contrastRatio: colorPair.contrastRatio,
          level: "AAA",
        });
      }

      // Check UI component contrast (for interactive elements)
      if (isInteractive && element.borderColor) {
        const borderRgb = this.parseColor(element.borderColor);
        if (borderRgb && bgRgb) {
          const borderContrast = this.calculateContrastRatio(borderRgb, bgRgb);

          if (borderContrast < this.thresholds.uiComponents) {
            warnings.push({
              ruleId: "ui-component-contrast",
              type: "warning",
              impact: "moderate",
              category: "perceivable",
              title: "UI component border contrast is low",
              description: `Border contrast ratio ${
                Math.round(borderContrast * 100) / 100
              }:1 is below 3:1`,
              element: element.selector,
              wcagCriteria: "1.4.11",
              wcagLevel: "AA",
            });
          }
        }
      }
    });

    // Generate summary and unique color pairs
    const uniquePairs = this.getUniqueColorPairs(colorPairs);
    const summary = this.generateSummary(issues, warnings, passed, colorPairs);

    return {
      colorPairs,
      uniqueColorPairs: uniquePairs,
      issues,
      warnings,
      passed,
      summary,
      score: this.calculateScore(issues, passed),
    };
  }

  /**
   * Parse color string to RGB object
   */
  parseColor(colorString) {
    if (!colorString) return null;

    // RGB/RGBA format
    const rgbMatch = colorString.match(
      /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/
    );
    if (rgbMatch) {
      return {
        r: parseInt(rgbMatch[1]),
        g: parseInt(rgbMatch[2]),
        b: parseInt(rgbMatch[3]),
        a: rgbMatch[4] ? parseFloat(rgbMatch[4]) : 1,
      };
    }

    // Hex format
    const hexMatch = colorString.match(
      /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i
    );
    if (hexMatch) {
      return {
        r: parseInt(hexMatch[1], 16),
        g: parseInt(hexMatch[2], 16),
        b: parseInt(hexMatch[3], 16),
        a: 1,
      };
    }

    // Short hex format
    const shortHexMatch = colorString.match(/^#?([a-f\d])([a-f\d])([a-f\d])$/i);
    if (shortHexMatch) {
      return {
        r: parseInt(shortHexMatch[1] + shortHexMatch[1], 16),
        g: parseInt(shortHexMatch[2] + shortHexMatch[2], 16),
        b: parseInt(shortHexMatch[3] + shortHexMatch[3], 16),
        a: 1,
      };
    }

    // Named colors (common ones)
    const namedColors = {
      white: { r: 255, g: 255, b: 255, a: 1 },
      black: { r: 0, g: 0, b: 0, a: 1 },
      red: { r: 255, g: 0, b: 0, a: 1 },
      green: { r: 0, g: 128, b: 0, a: 1 },
      blue: { r: 0, g: 0, b: 255, a: 1 },
      yellow: { r: 255, g: 255, b: 0, a: 1 },
      gray: { r: 128, g: 128, b: 128, a: 1 },
      grey: { r: 128, g: 128, b: 128, a: 1 },
    };

    const lowerColor = colorString.toLowerCase();
    if (namedColors[lowerColor]) {
      return namedColors[lowerColor];
    }

    return null;
  }

  /**
   * Calculate relative luminance
   */
  calculateLuminance(rgb) {
    const rsRGB = rgb.r / 255;
    const gsRGB = rgb.g / 255;
    const bsRGB = rgb.b / 255;

    const r =
      rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
    const g =
      gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
    const b =
      bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /**
   * Calculate contrast ratio between two colors
   */
  calculateContrastRatio(fg, bg) {
    const fgLuminance = this.calculateLuminance(fg);
    const bgLuminance = this.calculateLuminance(bg);

    const lighter = Math.max(fgLuminance, bgLuminance);
    const darker = Math.min(fgLuminance, bgLuminance);

    return (lighter + 0.05) / (darker + 0.05);
  }

  /**
   * Suggest accessible color alternatives
   */
  suggestAccessibleColors(fgRgb, bgRgb, requiredRatio) {
    const suggestions = [];
    const bgLuminance = this.calculateLuminance(bgRgb);

    // Determine if we should darken foreground (for light backgrounds) or lighten it
    const shouldDarken = bgLuminance > 0.5;

    // Generate suggestions by adjusting foreground color
    for (let adjustment = 0; adjustment <= 255; adjustment += 5) {
      const newFg = shouldDarken
        ? {
            r: Math.max(0, fgRgb.r - adjustment),
            g: Math.max(0, fgRgb.g - adjustment),
            b: Math.max(0, fgRgb.b - adjustment),
          }
        : {
            r: Math.min(255, fgRgb.r + adjustment),
            g: Math.min(255, fgRgb.g + adjustment),
            b: Math.min(255, fgRgb.b + adjustment),
          };

      const ratio = this.calculateContrastRatio(newFg, bgRgb);

      if (ratio >= requiredRatio) {
        suggestions.push({
          color: `rgb(${newFg.r}, ${newFg.g}, ${newFg.b})`,
          hex: this.rgbToHex(newFg),
          contrastRatio: Math.round(ratio * 100) / 100,
        });
        break;
      }
    }

    // Also suggest keeping fg and changing bg
    for (let adjustment = 0; adjustment <= 255; adjustment += 5) {
      const newBg = shouldDarken
        ? {
            r: Math.min(255, bgRgb.r + adjustment),
            g: Math.min(255, bgRgb.g + adjustment),
            b: Math.min(255, bgRgb.b + adjustment),
          }
        : {
            r: Math.max(0, bgRgb.r - adjustment),
            g: Math.max(0, bgRgb.g - adjustment),
            b: Math.max(0, bgRgb.b - adjustment),
          };

      const ratio = this.calculateContrastRatio(fgRgb, newBg);

      if (ratio >= requiredRatio) {
        suggestions.push({
          backgroundColor: `rgb(${newBg.r}, ${newBg.g}, ${newBg.b})`,
          hex: this.rgbToHex(newBg),
          contrastRatio: Math.round(ratio * 100) / 100,
        });
        break;
      }
    }

    return suggestions;
  }

  /**
   * Convert RGB to Hex
   */
  rgbToHex(rgb) {
    const toHex = (n) => {
      const hex = Math.round(n).toString(16);
      return hex.length === 1 ? "0" + hex : hex;
    };
    return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
  }

  /**
   * Get unique color pairs
   */
  getUniqueColorPairs(colorPairs) {
    const uniqueMap = new Map();

    colorPairs.forEach((pair) => {
      const key = `${pair.foreground}-${pair.background}`;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, {
          foreground: pair.foreground,
          background: pair.background,
          contrastRatio: pair.contrastRatio,
          passesAA: pair.passesAA,
          passesAAA: pair.passesAAA,
          count: 1,
        });
      } else {
        uniqueMap.get(key).count++;
      }
    });

    return Array.from(uniqueMap.values()).sort(
      (a, b) => a.contrastRatio - b.contrastRatio
    );
  }

  /**
   * Generate summary
   */
  generateSummary(issues, warnings, passed, colorPairs) {
    const totalChecked = colorPairs.length;
    const passesAA = colorPairs.filter((p) => p.passesAA).length;
    const passesAAA = colorPairs.filter((p) => p.passesAAA).length;
    const failsAA = colorPairs.filter((p) => !p.passesAA).length;

    // Find lowest contrast ratio
    const lowestContrast =
      colorPairs.length > 0
        ? Math.min(...colorPairs.map((p) => p.contrastRatio))
        : null;

    // Find average contrast ratio
    const avgContrast =
      colorPairs.length > 0
        ? colorPairs.reduce((sum, p) => sum + p.contrastRatio, 0) /
          colorPairs.length
        : null;

    return {
      totalChecked,
      passesAA,
      passesAAA,
      failsAA,
      lowestContrastRatio: lowestContrast
        ? Math.round(lowestContrast * 100) / 100
        : null,
      averageContrastRatio: avgContrast
        ? Math.round(avgContrast * 100) / 100
        : null,
      issueCount: issues.length,
      warningCount: warnings.length,
      passedCount: passed.length,
    };
  }

  /**
   * Calculate score
   */
  calculateScore(issues, passed) {
    const total = issues.length + passed.length;
    if (total === 0) return 100;

    const passRate = passed.length / total;
    return Math.round(passRate * 100);
  }
}

module.exports = new ColorContrastAnalyzer();

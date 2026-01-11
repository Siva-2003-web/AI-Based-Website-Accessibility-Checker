const cheerio = require("cheerio");

/**
 * Text & Content Analyzer Service
 * Analyzes text content for readability, clarity, and accessibility
 */
class TextContentAnalyzer {
  constructor() {
    // Common unclear/ambiguous terms
    this.ambiguousTerms = {
      links: [
        "click here",
        "here",
        "read more",
        "learn more",
        "more",
        "link",
        "this",
        "info",
        "details",
      ],
      buttons: ["submit", "click", "go", "ok", "yes", "no", "button", "press"],
      generic: ["stuff", "things", "various", "etc", "misc"],
    };

    // Complex words that could be simplified
    this.complexWords = {
      utilize: "use",
      implement: "use/do",
      facilitate: "help",
      commence: "start",
      terminate: "end/stop",
      endeavor: "try",
      ascertain: "find out",
      subsequently: "then/later",
      notwithstanding: "despite",
      aforementioned: "mentioned",
      "in order to": "to",
      "at this point in time": "now",
      "due to the fact that": "because",
      "in the event that": "if",
      "prior to": "before",
      "subsequent to": "after",
    };

    // Reading level thresholds
    this.readingLevelThresholds = {
      easy: { flesch: 80, gradeLevel: 6 },
      moderate: { flesch: 60, gradeLevel: 10 },
      difficult: { flesch: 30, gradeLevel: 14 },
    };
  }

  /**
   * Analyze all text content on a page
   */
  async analyze(html) {
    const $ = cheerio.load(html);
    const issues = [];
    const warnings = [];

    // Extract all text content
    const textContent = this.extractTextContent($);

    // Analyze reading level
    const readingLevel = this.analyzeReadingLevel(textContent.mainContent);

    // Analyze link text
    const linkAnalysis = this.analyzeLinkText($);
    issues.push(...linkAnalysis.issues);
    warnings.push(...linkAnalysis.warnings);

    // Analyze button text
    const buttonAnalysis = this.analyzeButtonText($);
    issues.push(...buttonAnalysis.issues);
    warnings.push(...buttonAnalysis.warnings);

    // Analyze form labels
    const formLabelAnalysis = this.analyzeFormLabels($);
    warnings.push(...formLabelAnalysis.warnings);

    // Check language attributes
    const languageAnalysis = this.analyzeLanguageAttributes($);
    issues.push(...languageAnalysis.issues);
    warnings.push(...languageAnalysis.warnings);

    // Analyze headings for clarity
    const headingAnalysis = this.analyzeHeadings($);
    warnings.push(...headingAnalysis.warnings);

    // Find complex language
    const complexityAnalysis = this.analyzeTextComplexity(
      textContent.mainContent
    );
    warnings.push(...complexityAnalysis.warnings);

    // Analyze abbreviations and acronyms
    const abbreviationAnalysis = this.analyzeAbbreviations($);
    warnings.push(...abbreviationAnalysis.warnings);

    return {
      textContent,
      readingLevel,
      linkAnalysis,
      buttonAnalysis,
      formLabelAnalysis,
      languageAnalysis,
      headingAnalysis,
      complexityAnalysis,
      abbreviationAnalysis,
      issues,
      warnings,
      summary: this.generateSummary({
        readingLevel,
        issues,
        warnings,
        textContent,
      }),
    };
  }

  /**
   * Extract text content from page
   */
  extractTextContent($) {
    // Remove script and style elements
    const $clone = $.root().clone();
    $clone.find("script, style, noscript").remove();

    // Get main content
    const mainContent =
      $clone
        .find('main, [role="main"], article, .content, #content')
        .text()
        .trim() || $clone.find("body").text().trim();

    // Get specific text elements
    const paragraphs = [];
    $("p").each((i, el) => {
      const text = $(el).text().trim();
      if (text.length > 20) {
        paragraphs.push(text);
      }
    });

    const headings = [];
    $("h1, h2, h3, h4, h5, h6").each((i, el) => {
      headings.push({
        level: parseInt(el.tagName[1]),
        text: $(el).text().trim(),
      });
    });

    return {
      mainContent: mainContent.substring(0, 50000), // Limit size
      paragraphs,
      headings,
      wordCount: this.countWords(mainContent),
      sentenceCount: this.countSentences(mainContent),
      characterCount: mainContent.length,
    };
  }

  /**
   * Analyze reading level using Flesch-Kincaid
   */
  analyzeReadingLevel(text) {
    if (!text || text.length < 100) {
      return {
        fleschScore: null,
        gradeLevel: null,
        difficulty: "unknown",
        message: "Insufficient text content to analyze",
      };
    }

    const words = this.countWords(text);
    const sentences = this.countSentences(text);
    const syllables = this.countSyllables(text);

    if (words < 10 || sentences < 1) {
      return {
        fleschScore: null,
        gradeLevel: null,
        difficulty: "unknown",
        message: "Insufficient text content to analyze",
      };
    }

    // Flesch Reading Ease Score
    // Higher = easier to read (0-100 scale typically)
    const fleschScore = Math.round(
      206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words)
    );

    // Flesch-Kincaid Grade Level
    const gradeLevel = Math.round(
      0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59
    );

    // Determine difficulty
    let difficulty;
    let recommendation;

    if (fleschScore >= 80) {
      difficulty = "easy";
      recommendation = "Text is easy to read. Suitable for a wide audience.";
    } else if (fleschScore >= 60) {
      difficulty = "moderate";
      recommendation =
        "Text is reasonably easy to read. Consider simplifying for wider accessibility.";
    } else if (fleschScore >= 30) {
      difficulty = "difficult";
      recommendation =
        "Text is fairly difficult. Consider simplifying language for better accessibility.";
    } else {
      difficulty = "very-difficult";
      recommendation =
        "Text is very difficult to read. Strongly recommend simplifying for accessibility.";
    }

    return {
      fleschScore: Math.max(0, Math.min(100, fleschScore)),
      gradeLevel: Math.max(1, Math.min(18, gradeLevel)),
      difficulty,
      recommendation,
      stats: {
        words,
        sentences,
        syllables,
        avgWordsPerSentence: Math.round(words / sentences),
        avgSyllablesPerWord: Math.round((syllables / words) * 10) / 10,
      },
    };
  }

  /**
   * Analyze link text clarity
   */
  analyzeLinkText($) {
    const issues = [];
    const warnings = [];
    const links = [];

    $("a").each((i, el) => {
      const $link = $(el);
      const text = $link.text().trim();
      const ariaLabel = $link.attr("aria-label");
      const title = $link.attr("title");
      const href = $link.attr("href") || "";

      const accessibleName = text || ariaLabel || "";
      const normalizedName = accessibleName.toLowerCase();

      links.push({
        text,
        ariaLabel,
        href: href.substring(0, 100),
        isAmbiguous: false,
      });

      // Check for empty links
      if (!accessibleName) {
        issues.push({
          ruleId: "link-text-empty",
          type: "error",
          impact: "critical",
          category: "text-content",
          title: "Link has no accessible text",
          description: "Links must have discernible text",
          element: `<a href="${href.substring(0, 50)}">`,
          recommendation: "Add descriptive text to the link",
          wcagCriteria: "2.4.4",
          wcagLevel: "A",
        });
      }
      // Check for ambiguous link text
      else if (this.ambiguousTerms.links.includes(normalizedName)) {
        warnings.push({
          ruleId: "link-text-ambiguous",
          type: "warning",
          impact: "moderate",
          category: "text-content",
          title: "Link text is ambiguous",
          description: `"${accessibleName}" doesn't describe the link destination`,
          element: `<a href="${href.substring(0, 30)}">${accessibleName}</a>`,
          recommendation:
            'Use descriptive text like "Read our privacy policy" instead of "Read more"',
          wcagCriteria: "2.4.4",
          wcagLevel: "A",
        });
        links[links.length - 1].isAmbiguous = true;
      }
      // Check for very short link text
      else if (
        accessibleName.length < 4 &&
        !["FAQ", "PDF", "RSS"].includes(accessibleName.toUpperCase())
      ) {
        warnings.push({
          ruleId: "link-text-short",
          type: "warning",
          impact: "minor",
          category: "text-content",
          title: "Link text is very short",
          description: `Link text "${accessibleName}" may not be descriptive enough`,
          recommendation: "Consider using more descriptive link text",
        });
      }
      // Check for URLs as link text
      else if (/^https?:\/\//i.test(accessibleName)) {
        warnings.push({
          ruleId: "link-text-url",
          type: "warning",
          impact: "moderate",
          category: "text-content",
          title: "Link text is a raw URL",
          description: "Using URLs as link text is not user-friendly",
          recommendation: "Replace URL with descriptive text",
        });
      }
    });

    // Check for duplicate link text with different destinations
    const linkTextMap = new Map();
    links.forEach((link) => {
      if (link.text) {
        if (linkTextMap.has(link.text)) {
          const existing = linkTextMap.get(link.text);
          if (
            existing.href !== link.href &&
            !existing.href.startsWith("#") &&
            !link.href.startsWith("#")
          ) {
            warnings.push({
              ruleId: "link-text-duplicate",
              type: "warning",
              impact: "moderate",
              category: "text-content",
              title: "Duplicate link text with different destinations",
              description: `Multiple links say "${link.text}" but go to different places`,
              recommendation:
                "Differentiate link text to indicate different destinations",
            });
          }
        } else {
          linkTextMap.set(link.text, link);
        }
      }
    });

    return {
      links,
      totalLinks: links.length,
      ambiguousLinks: links.filter((l) => l.isAmbiguous).length,
      issues,
      warnings,
    };
  }

  /**
   * Analyze button text clarity
   */
  analyzeButtonText($) {
    const issues = [];
    const warnings = [];
    const buttons = [];

    $(
      'button, [role="button"], input[type="button"], input[type="submit"]'
    ).each((i, el) => {
      const $btn = $(el);
      const text = $btn.text().trim() || $btn.attr("value") || "";
      const ariaLabel = $btn.attr("aria-label");
      const title = $btn.attr("title");

      const accessibleName = text || ariaLabel || "";
      const normalizedName = accessibleName.toLowerCase();

      buttons.push({
        text,
        ariaLabel,
        type: $btn.attr("type") || "button",
        isAmbiguous: false,
      });

      // Check for empty buttons
      if (!accessibleName) {
        issues.push({
          ruleId: "button-text-empty",
          type: "error",
          impact: "critical",
          category: "text-content",
          title: "Button has no accessible text",
          description: "Buttons must have discernible text",
          element: `<${el.tagName.toLowerCase()}>`,
          recommendation: "Add descriptive text to the button",
          wcagCriteria: "4.1.2",
          wcagLevel: "A",
        });
      }
      // Check for ambiguous button text
      else if (this.ambiguousTerms.buttons.includes(normalizedName)) {
        warnings.push({
          ruleId: "button-text-ambiguous",
          type: "warning",
          impact: "moderate",
          category: "text-content",
          title: "Button text is ambiguous",
          description: `"${accessibleName}" doesn't describe the button action`,
          element: `<button>${accessibleName}</button>`,
          recommendation:
            'Use descriptive text like "Submit order" instead of "Submit"',
        });
        buttons[buttons.length - 1].isAmbiguous = true;
      }
      // Check for very short button text
      else if (accessibleName.length < 2) {
        warnings.push({
          ruleId: "button-text-short",
          type: "warning",
          impact: "minor",
          category: "text-content",
          title: "Button text is very short",
          description: `Button text "${accessibleName}" may not be descriptive enough`,
          recommendation: "Consider using more descriptive button text",
        });
      }
      // Check for overly long button text
      else if (accessibleName.length > 50) {
        warnings.push({
          ruleId: "button-text-long",
          type: "warning",
          impact: "minor",
          category: "text-content",
          title: "Button text is very long",
          description: "Very long button text may be difficult to read",
          recommendation: "Consider shortening the button text",
        });
      }
    });

    return {
      buttons,
      totalButtons: buttons.length,
      ambiguousButtons: buttons.filter((b) => b.isAmbiguous).length,
      issues,
      warnings,
    };
  }

  /**
   * Analyze form label clarity
   */
  analyzeFormLabels($) {
    const warnings = [];
    const labels = [];

    $("label").each((i, el) => {
      const text = $(el).text().trim();

      labels.push({ text });

      // Check for unclear labels
      if (text && text.length < 3) {
        warnings.push({
          ruleId: "label-text-short",
          type: "warning",
          impact: "moderate",
          category: "text-content",
          title: "Form label is very short",
          description: `Label "${text}" may not clearly describe the input`,
          recommendation:
            "Use descriptive labels that explain what input is expected",
        });
      }

      // Check for placeholder-like labels
      if (/^(enter|type|input|your|the)\s/i.test(text)) {
        warnings.push({
          ruleId: "label-text-instruction",
          type: "warning",
          impact: "minor",
          category: "text-content",
          title: "Label starts with instruction word",
          description: `Label "${text}" starts with instruction word`,
          recommendation:
            'Labels should be nouns, not instructions (e.g., "Email address" not "Enter your email")',
        });
      }
    });

    return { labels, warnings };
  }

  /**
   * Analyze language attributes
   */
  analyzeLanguageAttributes($) {
    const issues = [];
    const warnings = [];

    // Check html lang
    const htmlLang = $("html").attr("lang");
    const htmlXmlLang = $("html").attr("xml:lang");

    if (!htmlLang && !htmlXmlLang) {
      issues.push({
        ruleId: "html-lang-missing",
        type: "error",
        impact: "serious",
        category: "language",
        title: "Page language not specified",
        description: "The html element is missing a lang attribute",
        recommendation: 'Add lang attribute to html element (e.g., lang="en")',
        wcagCriteria: "3.1.1",
        wcagLevel: "A",
      });
    } else if (htmlLang) {
      // Validate lang code
      if (!/^[a-z]{2,3}(-[A-Za-z]{2,4})?(-[A-Za-z0-9]+)?$/i.test(htmlLang)) {
        issues.push({
          ruleId: "html-lang-invalid",
          type: "error",
          impact: "serious",
          category: "language",
          title: "Invalid page language",
          description: `The lang value "${htmlLang}" is not a valid language code`,
          recommendation: "Use a valid BCP 47 language tag",
          wcagCriteria: "3.1.1",
          wcagLevel: "A",
        });
      }
    }

    // Check for text in different languages
    const langElements = $("[lang]").not("html");
    const languageChanges = [];

    langElements.each((i, el) => {
      const $el = $(el);
      const lang = $el.attr("lang");
      const text = $el.text().trim().substring(0, 50);

      languageChanges.push({ lang, text });
    });

    // Check for potential missing language markers
    // Look for common foreign phrases that should have lang attributes
    const foreignPhrases = [
      "lorem ipsum",
      "bon appétit",
      "c'est la vie",
      "gesundheit",
      "schadenfreude",
    ];
    const bodyText = $("body").text().toLowerCase();

    foreignPhrases.forEach((phrase) => {
      if (bodyText.includes(phrase)) {
        const hasLangAttr = langElements
          .toArray()
          .some((el) => $(el).text().toLowerCase().includes(phrase));

        if (!hasLangAttr) {
          warnings.push({
            ruleId: "language-change-unmarked",
            type: "warning",
            impact: "moderate",
            category: "language",
            title: "Foreign phrase may need language attribute",
            description: `Found phrase "${phrase}" without lang attribute`,
            recommendation:
              "Add lang attribute to elements containing text in a different language",
            wcagCriteria: "3.1.2",
            wcagLevel: "AA",
          });
        }
      }
    });

    return {
      htmlLang,
      languageChanges,
      issues,
      warnings,
    };
  }

  /**
   * Analyze heading clarity
   */
  analyzeHeadings($) {
    const warnings = [];

    $("h1, h2, h3, h4, h5, h6").each((i, el) => {
      const text = $(el).text().trim();

      // Check for very short headings
      if (text && text.length < 3) {
        warnings.push({
          ruleId: "heading-text-short",
          type: "warning",
          impact: "minor",
          category: "text-content",
          title: "Heading is very short",
          description: `Heading "${text}" may not be descriptive enough`,
          recommendation:
            "Use descriptive headings that summarize the section content",
        });
      }

      // Check for all caps
      if (text && text === text.toUpperCase() && text.length > 3) {
        warnings.push({
          ruleId: "heading-all-caps",
          type: "warning",
          impact: "minor",
          category: "text-content",
          title: "Heading is in all caps",
          description: "All caps text is harder to read",
          recommendation:
            "Use sentence case or title case. Apply CSS text-transform if uppercase styling is needed.",
        });
      }
    });

    return { warnings };
  }

  /**
   * Analyze text complexity
   */
  analyzeTextComplexity(text) {
    const warnings = [];
    const suggestions = [];

    if (!text) return { warnings, suggestions };

    const lowerText = text.toLowerCase();

    // Check for complex words/phrases
    for (const [complex, simple] of Object.entries(this.complexWords)) {
      if (lowerText.includes(complex.toLowerCase())) {
        suggestions.push({
          original: complex,
          suggestion: simple,
          context: this.findContext(text, complex),
        });
      }
    }

    if (suggestions.length > 3) {
      warnings.push({
        ruleId: "text-complex-words",
        type: "warning",
        impact: "moderate",
        category: "text-content",
        title: "Text contains complex language",
        description: `Found ${suggestions.length} instances of complex words/phrases that could be simplified`,
        recommendation:
          "Consider using simpler language for better accessibility",
        examples: suggestions.slice(0, 5),
      });
    }

    // Check for very long sentences
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    const longSentences = sentences.filter((s) => this.countWords(s) > 25);

    if (longSentences.length > 2) {
      warnings.push({
        ruleId: "text-long-sentences",
        type: "warning",
        impact: "minor",
        category: "text-content",
        title: "Text contains very long sentences",
        description: `Found ${longSentences.length} sentences with more than 25 words`,
        recommendation: "Consider breaking long sentences into shorter ones",
      });
    }

    // Check for very long paragraphs
    const paragraphPattern = /\n\n|\r\n\r\n/;
    const paragraphs = text
      .split(paragraphPattern)
      .filter((p) => p.trim().length > 0);
    const longParagraphs = paragraphs.filter((p) => this.countWords(p) > 150);

    if (longParagraphs.length > 1) {
      warnings.push({
        ruleId: "text-long-paragraphs",
        type: "warning",
        impact: "minor",
        category: "text-content",
        title: "Text contains very long paragraphs",
        description: "Long blocks of text are harder to read",
        recommendation: "Break long paragraphs into shorter ones",
      });
    }

    return { warnings, suggestions };
  }

  /**
   * Analyze abbreviations and acronyms
   */
  analyzeAbbreviations($) {
    const warnings = [];
    const abbreviations = [];

    // Find potential abbreviations (2-6 uppercase letters)
    const text = $("body").text();
    const abbrevPattern = /\b[A-Z]{2,6}\b/g;
    const matches = text.match(abbrevPattern) || [];

    // Get unique abbreviations
    const uniqueAbbrevs = [...new Set(matches)];

    // Check if they're defined with <abbr> or <acronym>
    uniqueAbbrevs.forEach((abbrev) => {
      const isExpanded =
        $(`abbr:contains("${abbrev}"), acronym:contains("${abbrev}")`).length >
          0 || $(`[title]:contains("${abbrev}")`).length > 0;

      abbreviations.push({
        text: abbrev,
        isExpanded,
        count: matches.filter((m) => m === abbrev).length,
      });
    });

    const unexpandedAbbrevs = abbreviations.filter(
      (a) => !a.isExpanded && a.count > 1
    );

    if (unexpandedAbbrevs.length > 0) {
      warnings.push({
        ruleId: "abbreviation-unexpanded",
        type: "warning",
        impact: "moderate",
        category: "text-content",
        title: "Unexpanded abbreviations found",
        description: `Found ${unexpandedAbbrevs.length} abbreviations that may need expansion`,
        examples: unexpandedAbbrevs.slice(0, 5).map((a) => a.text),
        recommendation: 'Use <abbr title="expansion"> to provide the full text',
        wcagCriteria: "3.1.4",
        wcagLevel: "AAA",
      });
    }

    return { abbreviations, warnings };
  }

  /**
   * Find context around a word
   */
  findContext(text, word) {
    const index = text.toLowerCase().indexOf(word.toLowerCase());
    if (index === -1) return "";

    const start = Math.max(0, index - 30);
    const end = Math.min(text.length, index + word.length + 30);

    return "..." + text.substring(start, end) + "...";
  }

  /**
   * Count words in text
   */
  countWords(text) {
    if (!text) return 0;
    return text
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 0).length;
  }

  /**
   * Count sentences in text
   */
  countSentences(text) {
    if (!text) return 0;
    const sentences = text.match(/[.!?]+/g);
    return sentences ? sentences.length : 1;
  }

  /**
   * Count syllables in text (simplified)
   */
  countSyllables(text) {
    if (!text) return 0;

    const words = text
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => /[a-z]/.test(w));
    let syllableCount = 0;

    words.forEach((word) => {
      word = word.replace(/[^a-z]/g, "");
      if (word.length <= 3) {
        syllableCount += 1;
      } else {
        // Count vowel groups
        const vowels = word.match(/[aeiouy]+/g);
        syllableCount += vowels ? vowels.length : 1;

        // Adjust for silent e
        if (word.endsWith("e")) {
          syllableCount -= 1;
        }
        // Ensure at least one syllable
        if (syllableCount < 1) {
          syllableCount = 1;
        }
      }
    });

    return syllableCount;
  }

  /**
   * Generate summary
   */
  generateSummary(data) {
    const { readingLevel, issues, warnings, textContent } = data;

    return {
      wordCount: textContent.wordCount,
      sentenceCount: textContent.sentenceCount,
      readingGradeLevel: readingLevel.gradeLevel,
      readingDifficulty: readingLevel.difficulty,
      fleschScore: readingLevel.fleschScore,
      totalIssues: issues.length,
      totalWarnings: warnings.length,
      criticalIssues: issues.filter((i) => i.impact === "critical").length,
      seriousIssues: issues.filter((i) => i.impact === "serious").length,
    };
  }
}

module.exports = new TextContentAnalyzer();

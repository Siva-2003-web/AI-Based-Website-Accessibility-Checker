const cheerio = require("cheerio");
const { JSDOM } = require("jsdom");

/**
 * HTML Structure Analyzer Service
 * Parses and analyzes HTML DOM for accessibility issues
 */
class HtmlStructureAnalyzer {
  constructor() {
    this.issues = [];
    this.warnings = [];
    this.passed = [];
  }

  /**
   * Analyze HTML content
   */
  async analyze(html, url = "") {
    this.issues = [];
    this.warnings = [];
    this.passed = [];

    const $ = cheerio.load(html);
    const dom = new JSDOM(html);
    const document = dom.window.document;

    const results = {
      semanticHtml: this.checkSemanticHtml($, document),
      headingHierarchy: this.checkHeadingHierarchy($),
      landmarks: this.checkLandmarks($, document),
      formLabels: this.checkFormLabels($),
      links: this.checkLinks($),
      tables: this.checkTables($),
      lists: this.checkLists($),
      language: this.checkLanguage($, document),
      documentStructure: this.checkDocumentStructure($, document),
      interactiveElements: this.checkInteractiveElements($),
    };

    return {
      issues: this.issues,
      warnings: this.warnings,
      passed: this.passed,
      summary: this.generateSummary(),
      details: results,
    };
  }

  /**
   * Check semantic HTML usage
   */
  checkSemanticHtml($, document) {
    const semanticElements = {
      header: $("header").length,
      nav: $("nav").length,
      main: $("main").length,
      article: $("article").length,
      section: $("section").length,
      aside: $("aside").length,
      footer: $("footer").length,
      figure: $("figure").length,
      figcaption: $("figcaption").length,
      time: $("time").length,
      mark: $("mark").length,
      details: $("details").length,
      summary: $("summary").length,
    };

    const presentationalElements = {
      div: $("div").length,
      span: $("span").length,
      b: $("b").length,
      i: $("i").length,
      u: $("u").length,
      font: $("font").length,
      center: $("center").length,
    };

    // Check for deprecated elements
    const deprecatedElements = ["font", "center", "marquee", "blink"];
    deprecatedElements.forEach((tag) => {
      const count = $(tag).length;
      if (count > 0) {
        this.addIssue({
          ruleId: "deprecated-element",
          type: "error",
          impact: "moderate",
          category: "semantic-html",
          title: `Deprecated <${tag}> element used`,
          description: `Found ${count} <${tag}> element(s). This element is deprecated and should not be used.`,
          recommendation: `Replace <${tag}> with CSS styling or semantic alternatives`,
          wcagCriteria: "4.1.1",
          wcagLevel: "A",
          count,
        });
      }
    });

    // Check div/span soup
    const totalElements = $("*").length;
    const divSpanRatio =
      (presentationalElements.div + presentationalElements.span) /
      totalElements;

    if (divSpanRatio > 0.5) {
      this.addWarning({
        ruleId: "semantic-structure",
        type: "warning",
        impact: "moderate",
        category: "semantic-html",
        title: "High ratio of non-semantic elements",
        description: `${Math.round(
          divSpanRatio * 100
        )}% of elements are <div> or <span>. Consider using more semantic HTML elements.`,
        recommendation:
          "Replace generic containers with semantic elements like <header>, <nav>, <main>, <section>, <article>, <aside>, <footer>",
      });
    } else {
      this.addPassed(
        "semantic-structure",
        "Good use of semantic HTML elements"
      );
    }

    // Check for presentational attributes
    const presentationalAttrs = [
      "align",
      "bgcolor",
      "border",
      "cellpadding",
      "cellspacing",
      "width",
      "height",
    ];
    let presentationalCount = 0;

    presentationalAttrs.forEach((attr) => {
      const elements = $(`[${attr}]`).not(
        "img, video, iframe, embed, object, canvas, svg"
      );
      presentationalCount += elements.length;
    });

    if (presentationalCount > 0) {
      this.addWarning({
        ruleId: "presentational-attrs",
        type: "warning",
        impact: "minor",
        category: "semantic-html",
        title: "Presentational attributes found",
        description: `Found ${presentationalCount} elements with presentational attributes`,
        recommendation: "Move styling to CSS instead of using HTML attributes",
      });
    }

    return {
      semanticElements,
      presentationalElements,
      totalElements,
      divSpanRatio: Math.round(divSpanRatio * 100),
      score: this.calculateSemanticScore(
        semanticElements,
        presentationalElements,
        totalElements
      ),
    };
  }

  /**
   * Check heading hierarchy
   */
  checkHeadingHierarchy($) {
    const headings = [];
    const issues = [];
    let previousLevel = 0;
    let hasH1 = false;
    let h1Count = 0;

    $("h1, h2, h3, h4, h5, h6").each((index, element) => {
      const $el = $(element);
      const level = parseInt(element.tagName[1]);
      const text = $el.text().trim().substring(0, 100);

      headings.push({
        level,
        text,
        id: $el.attr("id") || null,
        isEmpty: text.length === 0,
      });

      if (level === 1) {
        hasH1 = true;
        h1Count++;
      }

      // Check for skipped levels
      if (previousLevel > 0 && level > previousLevel + 1) {
        issues.push({
          type: "skipped-level",
          from: previousLevel,
          to: level,
          text,
        });
        this.addIssue({
          ruleId: "heading-skip",
          type: "error",
          impact: "moderate",
          category: "heading-hierarchy",
          title: `Heading level skipped from h${previousLevel} to h${level}`,
          description: `Found h${level} "${text}" after h${previousLevel}. Heading levels should not skip.`,
          element: `<h${level}>${text.substring(0, 50)}...</h${level}>`,
          recommendation: `Use h${previousLevel + 1} instead of h${level}`,
          wcagCriteria: "1.3.1",
          wcagLevel: "A",
        });
      }

      // Check for empty headings
      if (text.length === 0) {
        this.addIssue({
          ruleId: "empty-heading",
          type: "error",
          impact: "serious",
          category: "heading-hierarchy",
          title: "Empty heading found",
          description: `Found empty h${level} element`,
          element: `<h${level}></h${level}>`,
          recommendation:
            "Add text content to the heading or remove it if not needed",
          wcagCriteria: "1.3.1",
          wcagLevel: "A",
        });
      }

      previousLevel = level;
    });

    // Check for missing h1
    if (!hasH1 && headings.length > 0) {
      this.addIssue({
        ruleId: "missing-h1",
        type: "error",
        impact: "serious",
        category: "heading-hierarchy",
        title: "Page is missing an h1 heading",
        description:
          "Every page should have exactly one h1 heading that describes the main content",
        recommendation: "Add an h1 element as the main heading of the page",
        wcagCriteria: "1.3.1",
        wcagLevel: "A",
      });
    } else if (h1Count > 1) {
      this.addWarning({
        ruleId: "multiple-h1",
        type: "warning",
        impact: "moderate",
        category: "heading-hierarchy",
        title: "Multiple h1 headings found",
        description: `Found ${h1Count} h1 elements. Generally, a page should have only one h1.`,
        recommendation:
          "Consider having only one h1 that represents the main page heading",
      });
    } else if (hasH1 && issues.length === 0) {
      this.addPassed(
        "heading-hierarchy",
        "Heading hierarchy is properly structured"
      );
    }

    return {
      headings,
      hasH1,
      h1Count,
      totalHeadings: headings.length,
      issues,
      isValid: hasH1 && issues.length === 0,
    };
  }

  /**
   * Check landmark regions
   */
  checkLandmarks($, document) {
    const landmarks = {
      banner: $('header, [role="banner"]').length,
      navigation: $('nav, [role="navigation"]').length,
      main: $('main, [role="main"]').length,
      contentinfo: $('footer, [role="contentinfo"]').length,
      complementary: $('aside, [role="complementary"]').length,
      search: $('[role="search"]').length,
      form: $('[role="form"]').length,
      region: $(
        '[role="region"][aria-label], [role="region"][aria-labelledby], section[aria-label], section[aria-labelledby]'
      ).length,
    };

    // Check for main landmark
    if (landmarks.main === 0) {
      this.addIssue({
        ruleId: "missing-main-landmark",
        type: "error",
        impact: "serious",
        category: "landmarks",
        title: "Page is missing a main landmark",
        description: 'No <main> element or [role="main"] found',
        recommendation:
          "Add a <main> element to wrap the primary content of the page",
        wcagCriteria: "1.3.1",
        wcagLevel: "A",
      });
    } else if (landmarks.main > 1) {
      this.addWarning({
        ruleId: "multiple-main-landmarks",
        type: "warning",
        impact: "moderate",
        category: "landmarks",
        title: "Multiple main landmarks found",
        description: `Found ${landmarks.main} main landmarks. There should typically be only one.`,
        recommendation: "Use only one <main> element per page",
      });
    } else {
      this.addPassed("main-landmark", "Page has a main landmark");
    }

    // Check for navigation
    if (landmarks.navigation === 0) {
      this.addWarning({
        ruleId: "missing-navigation",
        type: "warning",
        impact: "moderate",
        category: "landmarks",
        title: "No navigation landmark found",
        description:
          "Consider adding <nav> elements to identify navigation regions",
        recommendation: "Wrap navigation links in <nav> elements",
      });
    } else {
      this.addPassed("navigation-landmark", "Page has navigation landmarks");
    }

    // Check for skip link
    const skipLink = $('a[href^="#"]').first();
    const hasSkipLink =
      skipLink.length > 0 &&
      (skipLink.text().toLowerCase().includes("skip") ||
        skipLink.text().toLowerCase().includes("main") ||
        skipLink.text().toLowerCase().includes("content"));

    if (!hasSkipLink) {
      this.addWarning({
        ruleId: "missing-skip-link",
        type: "warning",
        impact: "moderate",
        category: "landmarks",
        title: "No skip navigation link found",
        description:
          "A skip link helps keyboard users bypass repetitive content",
        recommendation:
          'Add a "Skip to main content" link at the beginning of the page',
        wcagCriteria: "2.4.1",
        wcagLevel: "A",
      });
    } else {
      this.addPassed("skip-link", "Page has a skip navigation link");
    }

    return {
      landmarks,
      hasSkipLink,
      totalLandmarks: Object.values(landmarks).reduce((a, b) => a + b, 0),
    };
  }

  /**
   * Check form labels
   */
  checkFormLabels($) {
    const formElements = [];
    const issues = [];
    let labeledCount = 0;
    let unlabeledCount = 0;

    // Check all form controls
    $("input, select, textarea").each((index, element) => {
      const $el = $(element);
      const type = $el.attr("type") || "text";
      const id = $el.attr("id");
      const name = $el.attr("name");
      const ariaLabel = $el.attr("aria-label");
      const ariaLabelledby = $el.attr("aria-labelledby");
      const title = $el.attr("title");
      const placeholder = $el.attr("placeholder");

      // Skip hidden inputs and buttons
      if (
        type === "hidden" ||
        type === "submit" ||
        type === "button" ||
        type === "reset" ||
        type === "image"
      ) {
        return;
      }

      const hasExplicitLabel = id && $(`label[for="${id}"]`).length > 0;
      const hasImplicitLabel = $el.closest("label").length > 0;
      const hasAriaLabel = !!ariaLabel || !!ariaLabelledby;
      const hasTitle = !!title;
      const isLabeled =
        hasExplicitLabel || hasImplicitLabel || hasAriaLabel || hasTitle;

      formElements.push({
        type: element.tagName.toLowerCase(),
        inputType: type,
        id,
        name,
        hasExplicitLabel,
        hasImplicitLabel,
        hasAriaLabel,
        hasTitle,
        placeholder,
        isLabeled,
      });

      if (isLabeled) {
        labeledCount++;
      } else {
        unlabeledCount++;
        this.addIssue({
          ruleId: "form-label-missing",
          type: "error",
          impact: "critical",
          category: "forms",
          title: "Form control missing label",
          description: `${element.tagName.toLowerCase()}${
            type !== "text" ? `[type="${type}"]` : ""
          } is missing an accessible label`,
          element: `<${element.tagName.toLowerCase()} type="${type}" name="${
            name || ""
          }">`,
          selector: id ? `#${id}` : `[name="${name}"]`,
          recommendation: placeholder
            ? `Add a <label for="${
                id || "element_id"
              }"> element. Note: placeholder is not a substitute for a label.`
            : "Add a <label> element or aria-label attribute",
          wcagCriteria: "1.3.1",
          wcagLevel: "A",
        });
      }

      // Check for placeholder-only labeling
      if (!isLabeled && placeholder) {
        this.addWarning({
          ruleId: "placeholder-as-label",
          type: "warning",
          impact: "serious",
          category: "forms",
          title: "Placeholder used as label",
          description:
            "Placeholder text disappears when user starts typing and is not announced by all screen readers",
          element: `<${element.tagName.toLowerCase()} placeholder="${placeholder}">`,
          recommendation:
            "Add a proper <label> element in addition to the placeholder",
        });
      }
    });

    // Check for required fields without indication
    $('[required], [aria-required="true"]').each((index, element) => {
      const $el = $(element);
      const id = $el.attr("id");
      const label = id ? $(`label[for="${id}"]`) : $el.closest("label");

      if (label.length > 0) {
        const labelText = label.text();
        if (
          !labelText.includes("*") &&
          !labelText.toLowerCase().includes("required")
        ) {
          this.addWarning({
            ruleId: "required-field-indication",
            type: "warning",
            impact: "moderate",
            category: "forms",
            title: "Required field not visually indicated",
            description:
              "Required fields should be visually indicated (e.g., with an asterisk)",
            recommendation:
              "Add a visual indicator like an asterisk (*) and explain its meaning",
          });
        }
      }
    });

    if (unlabeledCount === 0 && formElements.length > 0) {
      this.addPassed("form-labels", "All form controls have accessible labels");
    }

    return {
      formElements,
      labeledCount,
      unlabeledCount,
      totalControls: formElements.length,
      percentLabeled:
        formElements.length > 0
          ? Math.round((labeledCount / formElements.length) * 100)
          : 100,
    };
  }

  /**
   * Check links
   */
  checkLinks($) {
    const links = [];
    let issueCount = 0;

    $("a").each((index, element) => {
      const $el = $(element);
      const href = $el.attr("href");
      const text = $el.text().trim();
      const ariaLabel = $el.attr("aria-label");
      const title = $el.attr("title");
      const hasImage = $el.find("img").length > 0;
      const imageAlt = hasImage ? $el.find("img").attr("alt") : null;

      const accessibleName = text || ariaLabel || imageAlt || "";

      // Check for empty links
      if (!accessibleName && !title) {
        issueCount++;
        this.addIssue({
          ruleId: "link-name-missing",
          type: "error",
          impact: "serious",
          category: "links",
          title: "Link has no accessible name",
          description: "Links must have text content or accessible name",
          element: `<a href="${href?.substring(0, 50)}">`,
          recommendation: hasImage
            ? "Add alt text to the image inside the link"
            : "Add text content or aria-label to the link",
          wcagCriteria: "2.4.4",
          wcagLevel: "A",
        });
      }

      // Check for generic link text
      const genericTexts = [
        "click here",
        "read more",
        "learn more",
        "here",
        "more",
        "link",
      ];
      if (genericTexts.includes(accessibleName.toLowerCase())) {
        this.addWarning({
          ruleId: "link-generic-text",
          type: "warning",
          impact: "moderate",
          category: "links",
          title: "Link has generic text",
          description: `Link text "${accessibleName}" is not descriptive`,
          element: `<a href="${href?.substring(0, 50)}">${accessibleName}</a>`,
          recommendation:
            "Use descriptive link text that explains the destination or purpose",
        });
      }

      // Check for target="_blank" without warning
      if (
        $el.attr("target") === "_blank" &&
        !$el.attr("rel")?.includes("noopener")
      ) {
        this.addWarning({
          ruleId: "link-new-window",
          type: "warning",
          impact: "minor",
          category: "links",
          title: "Link opens in new window without warning",
          description: "Links that open in new windows should warn users",
          recommendation:
            'Add text indicating link opens in new window and include rel="noopener"',
        });
      }

      links.push({
        href,
        text: text.substring(0, 100),
        ariaLabel,
        hasImage,
        imageAlt,
        isExternal:
          href?.startsWith("http") &&
          !href?.includes(process.env.SITE_DOMAIN || ""),
        opensNewWindow: $el.attr("target") === "_blank",
      });
    });

    if (issueCount === 0 && links.length > 0) {
      this.addPassed("link-names", "All links have accessible names");
    }

    return {
      links,
      totalLinks: links.length,
      externalLinks: links.filter((l) => l.isExternal).length,
      linksOpeningNewWindow: links.filter((l) => l.opensNewWindow).length,
    };
  }

  /**
   * Check tables
   */
  checkTables($) {
    const tables = [];

    $("table").each((index, element) => {
      const $table = $(element);
      const hasCaption = $table.find("caption").length > 0;
      const hasThead = $table.find("thead").length > 0;
      const hasTh = $table.find("th").length > 0;
      const hasScope = $table.find("th[scope]").length > 0;
      const hasSummary = !!$table.attr("summary");
      const hasAriaLabel =
        !!$table.attr("aria-label") || !!$table.attr("aria-labelledby");
      const role = $table.attr("role");
      const isLayoutTable = role === "presentation" || role === "none";

      tables.push({
        hasCaption,
        hasThead,
        hasTh,
        hasScope,
        hasSummary,
        hasAriaLabel,
        isLayoutTable,
        rowCount: $table.find("tr").length,
        columnCount: $table.find("tr").first().find("td, th").length,
      });

      if (!isLayoutTable) {
        // Data table checks
        if (!hasCaption && !hasAriaLabel) {
          this.addWarning({
            ruleId: "table-caption",
            type: "warning",
            impact: "moderate",
            category: "tables",
            title: "Data table missing caption",
            description:
              "Data tables should have a caption or aria-label to describe their purpose",
            recommendation:
              "Add a <caption> element or aria-label to describe the table",
          });
        }

        if (!hasTh) {
          this.addIssue({
            ruleId: "table-headers",
            type: "error",
            impact: "serious",
            category: "tables",
            title: "Data table missing header cells",
            description:
              "Data tables should use <th> elements for header cells",
            recommendation: "Use <th> elements for column and/or row headers",
            wcagCriteria: "1.3.1",
            wcagLevel: "A",
          });
        } else if (!hasScope && $table.find("th").length > 1) {
          this.addWarning({
            ruleId: "table-scope",
            type: "warning",
            impact: "moderate",
            category: "tables",
            title: "Table headers missing scope",
            description:
              "Table headers should have scope attributes for complex tables",
            recommendation: 'Add scope="col" or scope="row" to <th> elements',
          });
        }
      }
    });

    return {
      tables,
      totalTables: tables.length,
      dataTables: tables.filter((t) => !t.isLayoutTable).length,
      layoutTables: tables.filter((t) => t.isLayoutTable).length,
    };
  }

  /**
   * Check lists
   */
  checkLists($) {
    const lists = {
      ul: $("ul").length,
      ol: $("ol").length,
      dl: $("dl").length,
    };

    // Check for fake lists (using br or line breaks instead of proper lists)
    let fakeListCount = 0;
    $("p, div").each((index, element) => {
      const $el = $(element);
      const html = $el.html() || "";
      const brCount = (html.match(/<br\s*\/?>/gi) || []).length;

      if (brCount >= 3) {
        // Might be a fake list
        const text = $el.text();
        if (text.match(/^[\s•\-\*\d\.]+/m)) {
          fakeListCount++;
        }
      }
    });

    if (fakeListCount > 0) {
      this.addWarning({
        ruleId: "fake-lists",
        type: "warning",
        impact: "moderate",
        category: "lists",
        title: "Possible fake lists detected",
        description: `Found ${fakeListCount} element(s) that might be lists but aren't using proper list markup`,
        recommendation:
          "Use <ul>, <ol>, or <dl> elements for lists instead of line breaks",
      });
    }

    return {
      ...lists,
      totalLists: lists.ul + lists.ol + lists.dl,
      fakeListCount,
    };
  }

  /**
   * Check language attributes
   */
  checkLanguage($, document) {
    const htmlLang = $("html").attr("lang");
    const htmlXmlLang = $("html").attr("xml:lang");
    const contentLanguage = $('meta[http-equiv="content-language"]').attr(
      "content"
    );

    // Check elements with different language
    const langElements = $("[lang]").not("html").length;

    if (!htmlLang) {
      this.addIssue({
        ruleId: "html-lang-missing",
        type: "error",
        impact: "serious",
        category: "language",
        title: "HTML element missing lang attribute",
        description: "The html element must have a lang attribute",
        element: "<html>",
        recommendation: 'Add lang attribute to html element (e.g., lang="en")',
        wcagCriteria: "3.1.1",
        wcagLevel: "A",
      });
    } else {
      // Validate lang code format
      const langCodeRegex = /^[a-z]{2,3}(-[A-Z]{2})?$/i;
      if (!langCodeRegex.test(htmlLang)) {
        this.addIssue({
          ruleId: "html-lang-invalid",
          type: "error",
          impact: "serious",
          category: "language",
          title: "Invalid lang attribute value",
          description: `The lang attribute value "${htmlLang}" is not valid`,
          recommendation:
            'Use a valid BCP 47 language tag (e.g., "en", "en-US", "es")',
          wcagCriteria: "3.1.1",
          wcagLevel: "A",
        });
      } else {
        this.addPassed("html-lang", "HTML element has valid lang attribute");
      }
    }

    return {
      htmlLang,
      htmlXmlLang,
      contentLanguage,
      langElements,
      isValid: !!htmlLang,
    };
  }

  /**
   * Check document structure
   */
  checkDocumentStructure($, document) {
    const title = $("title").text().trim();
    const hasDoctype = $("html")
      .parent()
      .html()
      ?.toLowerCase()
      .includes("<!doctype");
    const hasViewport = $('meta[name="viewport"]').length > 0;
    const hasCharset =
      $("meta[charset]").length > 0 ||
      $('meta[http-equiv="Content-Type"]').length > 0;

    // Check title
    if (!title) {
      this.addIssue({
        ruleId: "page-title-missing",
        type: "error",
        impact: "serious",
        category: "document-structure",
        title: "Page is missing a title",
        description: "Every page must have a descriptive title",
        recommendation: "Add a <title> element with descriptive text",
        wcagCriteria: "2.4.2",
        wcagLevel: "A",
      });
    } else if (title.length < 10) {
      this.addWarning({
        ruleId: "page-title-short",
        type: "warning",
        impact: "minor",
        category: "document-structure",
        title: "Page title is very short",
        description: `Title "${title}" may not be descriptive enough`,
        recommendation: "Use a more descriptive page title",
      });
    } else {
      this.addPassed("page-title", "Page has a descriptive title");
    }

    // Check viewport
    if (hasViewport) {
      const viewportContent = $('meta[name="viewport"]').attr("content") || "";
      if (
        viewportContent.includes("user-scalable=no") ||
        viewportContent.includes("maximum-scale=1")
      ) {
        this.addIssue({
          ruleId: "viewport-zoom",
          type: "error",
          impact: "critical",
          category: "document-structure",
          title: "Viewport disables zooming",
          description: "The viewport meta tag prevents users from zooming",
          recommendation:
            "Remove user-scalable=no and maximum-scale restrictions",
          wcagCriteria: "1.4.4",
          wcagLevel: "AA",
        });
      }
    }

    return {
      title: title.substring(0, 100),
      titleLength: title.length,
      hasDoctype,
      hasViewport,
      hasCharset,
    };
  }

  /**
   * Check interactive elements
   */
  checkInteractiveElements($) {
    const interactiveElements = [];

    // Check buttons
    $('button, [role="button"]').each((index, element) => {
      const $el = $(element);
      const text = $el.text().trim();
      const ariaLabel = $el.attr("aria-label");
      const hasAccessibleName = text || ariaLabel;

      if (!hasAccessibleName) {
        this.addIssue({
          ruleId: "button-name-missing",
          type: "error",
          impact: "critical",
          category: "interactive-elements",
          title: "Button has no accessible name",
          description: "Buttons must have text content or an accessible name",
          recommendation: "Add text content or aria-label to the button",
          wcagCriteria: "4.1.2",
          wcagLevel: "A",
        });
      }
    });

    // Check for click handlers on non-interactive elements
    $("[onclick]")
      .not('a, button, input, select, textarea, [role="button"], [role="link"]')
      .each((index, element) => {
        const tagName = element.tagName.toLowerCase();
        this.addWarning({
          ruleId: "non-interactive-click",
          type: "warning",
          impact: "serious",
          category: "interactive-elements",
          title: "Click handler on non-interactive element",
          description: `<${tagName}> with onclick may not be keyboard accessible`,
          element: `<${tagName} onclick="...">`,
          recommendation:
            'Use <button> or add role="button" tabindex="0" and keyboard handlers',
        });
      });

    // Check tabindex values
    $("[tabindex]").each((index, element) => {
      const tabindex = parseInt($(element).attr("tabindex"));
      if (tabindex > 0) {
        this.addWarning({
          ruleId: "positive-tabindex",
          type: "warning",
          impact: "moderate",
          category: "interactive-elements",
          title: "Positive tabindex value found",
          description: "Positive tabindex values disrupt the natural tab order",
          recommendation:
            'Use tabindex="0" to add elements to tab order, or "-1" to remove them',
        });
      }
    });

    return {
      buttons: $('button, [role="button"]').length,
      focusableElements: $(
        'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ).length,
    };
  }

  /**
   * Add issue
   */
  addIssue(issue) {
    this.issues.push({
      id: `${issue.ruleId}_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 5)}`,
      ...issue,
    });
  }

  /**
   * Add warning
   */
  addWarning(warning) {
    this.warnings.push({
      id: `${warning.ruleId}_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 5)}`,
      type: "warning",
      ...warning,
    });
  }

  /**
   * Add passed check
   */
  addPassed(ruleId, description) {
    this.passed.push({ ruleId, description });
  }

  /**
   * Calculate semantic score
   */
  calculateSemanticScore(semantic, presentational, total) {
    if (total === 0) return 100;

    const semanticCount = Object.values(semantic).reduce((a, b) => a + b, 0);
    const presentationalBad = presentational.font + presentational.center;

    let score = 70; // Base score
    score += Math.min(15, semanticCount * 2); // Bonus for semantic elements
    score -= presentationalBad * 5; // Penalty for bad elements

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Generate summary
   */
  generateSummary() {
    return {
      totalIssues: this.issues.length,
      totalWarnings: this.warnings.length,
      totalPassed: this.passed.length,
      criticalIssues: this.issues.filter((i) => i.impact === "critical").length,
      seriousIssues: this.issues.filter((i) => i.impact === "serious").length,
      moderateIssues: this.issues.filter((i) => i.impact === "moderate").length,
      minorIssues: this.issues.filter((i) => i.impact === "minor").length,
      categories: {
        "semantic-html": this.issues.filter(
          (i) => i.category === "semantic-html"
        ).length,
        "heading-hierarchy": this.issues.filter(
          (i) => i.category === "heading-hierarchy"
        ).length,
        landmarks: this.issues.filter((i) => i.category === "landmarks").length,
        forms: this.issues.filter((i) => i.category === "forms").length,
        links: this.issues.filter((i) => i.category === "links").length,
        tables: this.issues.filter((i) => i.category === "tables").length,
        language: this.issues.filter((i) => i.category === "language").length,
      },
    };
  }
}

module.exports = new HtmlStructureAnalyzer();

const cheerio = require("cheerio");

/**
 * Enhanced WCAG 2.1/2.2 Rules Engine
 * Comprehensive accessibility checks beyond basic axe-core coverage
 */
class WcagRulesEngine {
  constructor() {
    this.issues = [];
    this.warnings = [];
    this.passed = [];
    this.issueCounter = 0;
  }

  /**
   * Run all WCAG checks
   */
  async analyze(html, options = {}) {
    this.issues = [];
    this.warnings = [];
    this.passed = [];
    this.issueCounter = 0;

    const $ = cheerio.load(html);

    // WCAG 2.1 Level A
    this.check_1_1_1_NonTextContent($);
    this.check_1_3_1_InfoRelationships($);
    this.check_1_3_2_MeaningfulSequence($);
    this.check_1_3_3_SensoryCharacteristics($);
    this.check_1_4_1_UseOfColor($);
    this.check_2_1_1_Keyboard($);
    this.check_2_1_4_CharacterKeyShortcuts($);
    this.check_2_2_1_TimingAdjustable($);
    this.check_2_2_2_PauseStopHide($);
    this.check_2_3_1_FlashingContent($);
    this.check_2_4_1_BypassBlocks($);
    this.check_2_4_2_PageTitled($);
    this.check_2_4_3_FocusOrder($);
    this.check_2_4_4_LinkPurpose($);
    this.check_2_5_1_PointerGestures($);
    this.check_2_5_2_PointerCancellation($);
    this.check_2_5_3_LabelInName($);
    this.check_2_5_4_MotionActuation($);
    this.check_3_1_1_LanguageOfPage($);
    this.check_3_2_1_OnFocus($);
    this.check_3_2_2_OnInput($);
    this.check_3_3_1_ErrorIdentification($);
    this.check_3_3_2_LabelsOrInstructions($);
    this.check_4_1_1_Parsing($);
    this.check_4_1_2_NameRoleValue($);
    this.check_4_1_3_StatusMessages($);

    // WCAG 2.1 Level AA
    this.check_1_3_4_Orientation($);
    this.check_1_3_5_IdentifyInputPurpose($);
    this.check_1_4_4_ResizeText($);
    this.check_1_4_10_Reflow($);
    this.check_1_4_11_NonTextContrast($);
    this.check_1_4_12_TextSpacing($);
    this.check_1_4_13_ContentOnHoverFocus($);
    this.check_2_4_5_MultipleWays($);
    this.check_2_4_6_HeadingsAndLabels($);
    this.check_2_4_7_FocusVisible($);
    this.check_3_1_2_LanguageOfParts($);
    this.check_3_2_3_ConsistentNavigation($);
    this.check_3_2_4_ConsistentIdentification($);
    this.check_3_3_3_ErrorSuggestion($);
    this.check_3_3_4_ErrorPrevention($);

    // WCAG 2.2 New Criteria
    this.check_2_4_11_FocusNotObscured($);
    this.check_2_5_7_DraggingMovements($);
    this.check_2_5_8_TargetSize($);
    this.check_3_2_6_ConsistentHelp($);
    this.check_3_3_7_RedundantEntry($);
    this.check_3_3_8_AccessibleAuthentication($);

    return {
      issues: this.issues,
      warnings: this.warnings,
      passed: this.passed,
      summary: this.generateSummary(),
      score: this.calculateScore(),
    };
  }

  // ==================== WCAG 2.1 Level A ====================

  check_1_1_1_NonTextContent($) {
    // Check images
    $("img").each((i, el) => {
      const $el = $(el);
      const alt = $el.attr("alt");
      const role = $el.attr("role");
      const ariaHidden = $el.attr("aria-hidden");

      if (
        alt === undefined &&
        role !== "presentation" &&
        role !== "none" &&
        ariaHidden !== "true"
      ) {
        this.addIssue(
          "1.1.1",
          "A",
          "critical",
          "Image missing alt attribute",
          `<img src="${($el.attr("src") || "").substring(0, 30)}...">`,
          'Add alt="" for decorative images or descriptive alt text for informative images'
        );
      }
    });

    // Check SVGs
    $("svg").each((i, el) => {
      const $el = $(el);
      const hasTitle = $el.find("title").length > 0;
      const ariaLabel = $el.attr("aria-label");
      const ariaHidden = $el.attr("aria-hidden");
      const role = $el.attr("role");

      if (
        !hasTitle &&
        !ariaLabel &&
        ariaHidden !== "true" &&
        role !== "presentation"
      ) {
        this.addWarning(
          "1.1.1",
          "A",
          "serious",
          "SVG may need accessible name",
          "<svg>...</svg>",
          "Add <title> element or aria-label to SVG"
        );
      }
    });

    // Check canvas
    $("canvas").each((i, el) => {
      const $el = $(el);
      const fallback = $el.text().trim();
      const ariaLabel = $el.attr("aria-label");

      if (!fallback && !ariaLabel) {
        this.addIssue(
          "1.1.1",
          "A",
          "serious",
          "Canvas without fallback content",
          "<canvas>...</canvas>",
          "Provide fallback content inside canvas element"
        );
      }
    });

    // Check object/embed
    $("object, embed").each((i, el) => {
      const $el = $(el);
      if (!$el.text().trim() && !$el.attr("aria-label")) {
        this.addIssue(
          "1.1.1",
          "A",
          "serious",
          "Embedded content without alternative",
          `<${el.tagName.toLowerCase()}>`,
          "Provide alternative text content"
        );
      }
    });

    // Check audio/video
    $("audio, video").each((i, el) => {
      const $el = $(el);
      const hasTrack = $el.find("track").length > 0;
      if (!hasTrack) {
        this.addWarning(
          "1.1.1",
          "A",
          "serious",
          "Media may need captions/transcript",
          `<${el.tagName.toLowerCase()}>`,
          "Add <track> for captions or provide transcript"
        );
      }
    });
  }

  check_1_3_1_InfoRelationships($) {
    // Check data tables
    $("table").each((i, el) => {
      const $table = $(el);
      const role = $table.attr("role");
      if (role === "presentation" || role === "none") return;

      const hasTh = $table.find("th").length > 0;
      const hasScope = $table.find("th[scope]").length > 0;

      if (!hasTh) {
        this.addIssue(
          "1.3.1",
          "A",
          "serious",
          "Data table missing header cells",
          "<table>",
          "Use <th> elements for table headers"
        );
      } else if (!hasScope && $table.find("th").length > 1) {
        this.addWarning(
          "1.3.1",
          "A",
          "moderate",
          "Table headers missing scope",
          "<table>",
          'Add scope="col" or scope="row" to <th> elements'
        );
      }
    });

    // Check fieldsets without legends
    $("fieldset").each((i, el) => {
      const $el = $(el);
      if ($el.find("legend").length === 0) {
        this.addIssue(
          "1.3.1",
          "A",
          "moderate",
          "Fieldset missing legend",
          "<fieldset>...</fieldset>",
          "Add <legend> to describe the fieldset purpose"
        );
      }
    });

    // Check lists
    $("ul, ol").each((i, el) => {
      const $el = $(el);
      const invalidChildren = $el.children().not("li, script, template").length;
      if (invalidChildren > 0) {
        this.addIssue(
          "1.3.1",
          "A",
          "moderate",
          "List contains non-li children",
          `<${el.tagName.toLowerCase()}>`,
          "Only <li> elements should be direct children of lists"
        );
      }
    });
  }

  check_1_3_2_MeaningfulSequence($) {
    // Check for CSS that might affect reading order
    const hasFlexReverse = $(
      '[style*="flex-direction: row-reverse"], [style*="flex-direction: column-reverse"]'
    ).length;
    const hasOrder = $('[style*="order:"]').length;

    if (hasFlexReverse > 0 || hasOrder > 0) {
      this.addWarning(
        "1.3.2",
        "A",
        "moderate",
        "CSS may affect reading order",
        "flex-direction: reverse / order:",
        "Ensure visual order matches DOM order for reading"
      );
    }
  }

  check_1_3_3_SensoryCharacteristics($) {
    const bodyText = $("body").text().toLowerCase();
    const sensoryPatterns = [
      /click the (red|green|blue|yellow) button/i,
      /the (left|right|above|below) section/i,
      /the (round|square|circular) icon/i,
      /look at the (image|picture) (to the|on the)/i,
    ];

    sensoryPatterns.forEach((pattern) => {
      if (pattern.test(bodyText)) {
        this.addWarning(
          "1.3.3",
          "A",
          "moderate",
          "Instructions may rely on sensory characteristics",
          "Text content",
          "Avoid relying solely on shape, color, size, or location"
        );
      }
    });
  }

  check_1_4_1_UseOfColor($) {
    // Check links that only differ by color
    $("a").each((i, el) => {
      const $el = $(el);
      const style = $el.attr("style") || "";
      const hasUnderline =
        style.includes("text-decoration") && !style.includes("none");

      // Links without underlines may be problematic
      if (
        style.includes("text-decoration: none") ||
        style.includes("text-decoration:none")
      ) {
        this.addWarning(
          "1.4.1",
          "A",
          "moderate",
          "Link may not be distinguishable from text",
          `<a style="text-decoration:none">`,
          "Ensure links are identifiable without relying only on color"
        );
      }
    });
  }

  check_2_1_1_Keyboard($) {
    // Check for mouse-only handlers without keyboard equivalents
    $("[onmouseover], [onmouseout], [ondblclick]").each((i, el) => {
      const $el = $(el);
      const hasKeyboard =
        $el.attr("onkeydown") ||
        $el.attr("onkeyup") ||
        $el.attr("onkeypress") ||
        $el.attr("onfocus") ||
        $el.attr("onblur");

      if (!hasKeyboard) {
        this.addWarning(
          "2.1.1",
          "A",
          "serious",
          "Mouse event without keyboard equivalent",
          `<${el.tagName.toLowerCase()} onmouse*>`,
          "Add keyboard event handlers"
        );
      }
    });

    // Check custom controls
    $("[onclick]")
      .not("a, button, input, select, textarea")
      .each((i, el) => {
        const $el = $(el);
        const tabindex = $el.attr("tabindex");
        const role = $el.attr("role");

        if (tabindex === undefined && !role) {
          this.addIssue(
            "2.1.1",
            "A",
            "critical",
            "Clickable element not keyboard accessible",
            `<${el.tagName.toLowerCase()} onclick>`,
            'Add tabindex="0" and keyboard handlers, or use <button>'
          );
        }
      });
  }

  check_2_1_4_CharacterKeyShortcuts($) {
    // Check for accesskey attributes
    $("[accesskey]").each((i, el) => {
      this.addWarning(
        "2.1.4",
        "A",
        "moderate",
        "Character key shortcut may conflict",
        `accesskey="${$(el).attr("accesskey")}"`,
        "Ensure shortcut can be remapped or disabled"
      );
    });
  }

  check_2_2_1_TimingAdjustable($) {
    // Check for meta refresh
    $('meta[http-equiv="refresh"]').each((i, el) => {
      const content = $(el).attr("content") || "";
      if (!content.startsWith("0")) {
        this.addIssue(
          "2.2.1",
          "A",
          "critical",
          "Auto-refresh or redirect with timing",
          `<meta http-equiv="refresh" content="${content}">`,
          "Remove auto-refresh or provide user control"
        );
      }
    });
  }

  check_2_2_2_PauseStopHide($) {
    // Check for auto-playing media
    $("audio[autoplay], video[autoplay]").each((i, el) => {
      const $el = $(el);
      if (!$el.attr("controls")) {
        this.addIssue(
          "2.2.2",
          "A",
          "serious",
          "Auto-playing media without controls",
          `<${el.tagName.toLowerCase()} autoplay>`,
          "Add controls attribute for pause/stop"
        );
      }
    });

    // Check for marquee
    $("marquee").each(() => {
      this.addIssue(
        "2.2.2",
        "A",
        "serious",
        "Marquee element causes moving content",
        "<marquee>",
        "Remove marquee - use CSS animation with pause control instead"
      );
    });

    // Check for blink
    $("blink").each(() => {
      this.addIssue(
        "2.2.2",
        "A",
        "critical",
        "Blink element causes flashing",
        "<blink>",
        "Remove blink element"
      );
    });
  }

  check_2_3_1_FlashingContent($) {
    // Check for potential flashing (animation-intensive styles)
    $('[style*="animation"]').each((i, el) => {
      const style = $(el).attr("style") || "";
      if (
        style.includes("duration") &&
        (style.includes("0.05s") || style.includes("50ms"))
      ) {
        this.addWarning(
          "2.3.1",
          "A",
          "critical",
          "Fast animation may cause flashing",
          "Rapid CSS animation",
          "Ensure flashing does not exceed 3 times per second"
        );
      }
    });
  }

  check_2_4_1_BypassBlocks($) {
    // Check for skip link
    const skipLink = $('a[href^="#"]').first();
    const hasSkipLink =
      skipLink.length > 0 &&
      /skip|main|content|navigation/i.test(skipLink.text());

    // Check for landmarks
    const hasMain = $('main, [role="main"]').length > 0;
    const hasNav = $('nav, [role="navigation"]').length > 0;

    if (!hasSkipLink && !hasMain) {
      this.addIssue(
        "2.4.1",
        "A",
        "serious",
        "No skip link or main landmark",
        "Page structure",
        "Add skip link or <main> element"
      );
    } else {
      this.addPassed("2.4.1", "Skip mechanism present");
    }
  }

  check_2_4_2_PageTitled($) {
    const title = $("title").text().trim();
    if (!title) {
      this.addIssue(
        "2.4.2",
        "A",
        "serious",
        "Page missing title",
        "<head>",
        "Add a descriptive <title> element"
      );
    } else if (title.length < 5) {
      this.addWarning(
        "2.4.2",
        "A",
        "moderate",
        "Page title too short",
        `<title>${title}</title>`,
        "Use a more descriptive title"
      );
    } else {
      this.addPassed("2.4.2", "Page has title");
    }
  }

  check_2_4_3_FocusOrder($) {
    // Check for positive tabindex
    $("[tabindex]").each((i, el) => {
      const tabindex = parseInt($(el).attr("tabindex"));
      if (tabindex > 0) {
        this.addIssue(
          "2.4.3",
          "A",
          "moderate",
          "Positive tabindex disrupts focus order",
          `tabindex="${tabindex}"`,
          'Use tabindex="0" or "-1" instead'
        );
      }
    });
  }

  check_2_4_4_LinkPurpose($) {
    const genericTexts = [
      "click",
      "here",
      "more",
      "read more",
      "learn more",
      "link",
      "this",
    ];

    $("a").each((i, el) => {
      const text = $(el).text().trim().toLowerCase();
      if (genericTexts.includes(text)) {
        this.addIssue(
          "2.4.4",
          "A",
          "moderate",
          "Link purpose not clear from text",
          `<a>${text}</a>`,
          "Use descriptive link text"
        );
      }
    });
  }

  check_2_5_1_PointerGestures($) {
    // Check for potential gesture-only controls
    $("[ontouchstart], [ontouchmove]").each((i, el) => {
      if (!$(el).attr("onclick") && !$(el).attr("onkeydown")) {
        this.addWarning(
          "2.5.1",
          "A",
          "serious",
          "Touch gesture may lack alternative",
          `<${el.tagName.toLowerCase()} ontouch*>`,
          "Provide single-pointer alternative"
        );
      }
    });
  }

  check_2_5_2_PointerCancellation($) {
    // Check for mousedown without mouseup alternative
    $("[onmousedown]").each((i, el) => {
      if (!$(el).attr("onclick") && !$(el).attr("onmouseup")) {
        this.addWarning(
          "2.5.2",
          "A",
          "moderate",
          "Action may trigger on down-event",
          `<${el.tagName.toLowerCase()} onmousedown>`,
          "Use click/mouseup for cancellable actions"
        );
      }
    });
  }

  check_2_5_3_LabelInName($) {
    // Check buttons/links with aria-label that doesn't match visible text
    $("[aria-label]").each((i, el) => {
      const $el = $(el);
      const ariaLabel = ($el.attr("aria-label") || "").toLowerCase();
      const visibleText = $el.text().trim().toLowerCase();

      if (visibleText && ariaLabel && !ariaLabel.includes(visibleText)) {
        this.addIssue(
          "2.5.3",
          "A",
          "serious",
          "Accessible name does not include visible label",
          `aria-label="${ariaLabel}" vs visible: "${visibleText}"`,
          "Ensure aria-label includes the visible text"
        );
      }
    });
  }

  check_2_5_4_MotionActuation($) {
    // Check for device motion handlers
    if ($("[ondevicemotion], [ondeviceorientation]").length > 0) {
      this.addWarning(
        "2.5.4",
        "A",
        "serious",
        "Motion-activated functionality detected",
        "Device motion events",
        "Provide alternative input method and ability to disable"
      );
    }
  }

  check_3_1_1_LanguageOfPage($) {
    const htmlLang = $("html").attr("lang");
    if (!htmlLang) {
      this.addIssue(
        "3.1.1",
        "A",
        "serious",
        "Page language not specified",
        "<html>",
        'Add lang attribute (e.g., lang="en")'
      );
    } else if (!/^[a-z]{2,3}(-[a-z]{2,4})?$/i.test(htmlLang)) {
      this.addIssue(
        "3.1.1",
        "A",
        "serious",
        "Invalid language code",
        `lang="${htmlLang}"`,
        "Use valid BCP 47 language tag"
      );
    } else {
      this.addPassed("3.1.1", "Page language specified");
    }
  }

  check_3_2_1_OnFocus($) {
    // Check for onfocus that changes context
    $("[onfocus]").each((i, el) => {
      const handler = $(el).attr("onfocus") || "";
      if (/submit|location|href|window\.open/i.test(handler)) {
        this.addIssue(
          "3.2.1",
          "A",
          "critical",
          "Focus causes context change",
          `onfocus="${handler.substring(0, 30)}..."`,
          "Remove automatic context changes on focus"
        );
      }
    });
  }

  check_3_2_2_OnInput($) {
    // Check select elements that auto-submit
    $("select[onchange]").each((i, el) => {
      const handler = $(el).attr("onchange") || "";
      if (/submit|location|href|window\.open/i.test(handler)) {
        this.addIssue(
          "3.2.2",
          "A",
          "serious",
          "Select auto-submits on change",
          `<select onchange="${handler.substring(0, 30)}...">`,
          "Add a submit button instead of auto-submit"
        );
      }
    });
  }

  check_3_3_1_ErrorIdentification($) {
    // Check for error messages near form fields
    $('input[required], [aria-required="true"]').each((i, el) => {
      const $el = $(el);
      const ariaDescribedby = $el.attr("aria-describedby");
      const ariaErrormessage = $el.attr("aria-errormessage");

      if (!ariaDescribedby && !ariaErrormessage) {
        this.addWarning(
          "3.3.1",
          "A",
          "moderate",
          "Required field may lack error description",
          `<input required>`,
          "Add aria-describedby or aria-errormessage for error states"
        );
      }
    });
  }

  check_3_3_2_LabelsOrInstructions($) {
    $("input, select, textarea").each((i, el) => {
      const $el = $(el);
      const type = $el.attr("type");
      if (type === "hidden" || type === "submit" || type === "button") return;

      const id = $el.attr("id");
      const hasLabel = id && $(`label[for="${id}"]`).length > 0;
      const hasParentLabel = $el.closest("label").length > 0;
      const hasAria = $el.attr("aria-label") || $el.attr("aria-labelledby");

      if (!hasLabel && !hasParentLabel && !hasAria) {
        this.addIssue(
          "3.3.2",
          "A",
          "critical",
          "Form control missing label",
          `<${el.tagName.toLowerCase()}>`,
          "Add <label>, aria-label, or aria-labelledby"
        );
      }
    });
  }

  check_4_1_1_Parsing($) {
    // Check duplicate IDs
    const ids = {};
    $("[id]").each((i, el) => {
      const id = $(el).attr("id");
      if (ids[id]) {
        this.addIssue(
          "4.1.1",
          "A",
          "serious",
          "Duplicate ID found",
          `id="${id}"`,
          "Ensure all IDs are unique"
        );
      }
      ids[id] = true;
    });
  }

  check_4_1_2_NameRoleValue($) {
    // Checked in ariaValidator - add summary check here
    $("[role]").each((i, el) => {
      const $el = $(el);
      const role = $el.attr("role");
      const hasName =
        $el.attr("aria-label") ||
        $el.attr("aria-labelledby") ||
        $el.text().trim();

      if (
        ["button", "link", "menuitem", "tab", "checkbox", "radio"].includes(
          role
        ) &&
        !hasName
      ) {
        this.addIssue(
          "4.1.2",
          "A",
          "critical",
          "Interactive element missing accessible name",
          `<${el.tagName.toLowerCase()} role="${role}">`,
          "Add aria-label or text content"
        );
      }
    });
  }

  check_4_1_3_StatusMessages($) {
    // Check for potential status containers without live regions
    $(
      ".alert, .error, .success, .warning, .notification, .toast, .message"
    ).each((i, el) => {
      const $el = $(el);
      const role = $el.attr("role");
      const ariaLive = $el.attr("aria-live");

      if (!role && !ariaLive) {
        this.addWarning(
          "4.1.3",
          "A",
          "moderate",
          "Status message may need aria-live",
          `<${el.tagName.toLowerCase()} class="${$(el).attr("class")}">`,
          'Add role="status" or aria-live="polite"'
        );
      }
    });
  }

  // ==================== WCAG 2.1 Level AA ====================

  check_1_3_4_Orientation($) {
    // Check viewport for orientation lock
    $('meta[name="viewport"]').each((i, el) => {
      const content = $(el).attr("content") || "";
      if (content.includes("orientation")) {
        this.addWarning(
          "1.3.4",
          "AA",
          "serious",
          "Viewport may restrict orientation",
          "meta viewport",
          "Remove orientation restrictions"
        );
      }
    });
  }

  check_1_3_5_IdentifyInputPurpose($) {
    const purposeInputs = {
      name: ["name", "fullname", "full-name"],
      email: ["email", "mail"],
      tel: ["tel", "phone", "mobile"],
      "street-address": ["address", "street"],
      "postal-code": ["zip", "postal", "postcode"],
      "cc-number": ["card", "credit", "ccnumber"],
      username: ["username", "user"],
      "current-password": ["password", "pass"],
      "new-password": ["newpassword", "new-password"],
    };

    $("input").each((i, el) => {
      const $el = $(el);
      const name = ($el.attr("name") || "").toLowerCase();
      const id = ($el.attr("id") || "").toLowerCase();
      const autocomplete = $el.attr("autocomplete");

      for (const [purpose, patterns] of Object.entries(purposeInputs)) {
        if (patterns.some((p) => name.includes(p) || id.includes(p))) {
          if (!autocomplete) {
            this.addWarning(
              "1.3.5",
              "AA",
              "moderate",
              "Input may need autocomplete attribute",
              `<input name="${name || id}">`,
              `Add autocomplete="${purpose}"`
            );
          }
          break;
        }
      }
    });
  }

  check_1_4_4_ResizeText($) {
    // Check viewport for scalability
    $('meta[name="viewport"]').each((i, el) => {
      const content = $(el).attr("content") || "";
      if (
        content.includes("user-scalable=no") ||
        content.includes("user-scalable=0") ||
        content.includes("maximum-scale=1")
      ) {
        this.addIssue(
          "1.4.4",
          "AA",
          "critical",
          "Viewport prevents text resizing",
          "meta viewport",
          "Remove user-scalable=no and maximum-scale=1"
        );
      }
    });
  }

  check_1_4_10_Reflow($) {
    // Check for horizontal scrolling indicators
    $('[style*="overflow-x: scroll"], [style*="overflow-x:scroll"]').each(
      (i, el) => {
        this.addWarning(
          "1.4.10",
          "AA",
          "moderate",
          "Horizontal scroll may cause reflow issues",
          "overflow-x: scroll",
          "Ensure content reflows at 320px width"
        );
      }
    );
  }

  check_1_4_11_NonTextContrast($) {
    // Check form controls for border visibility
    $("input, select, textarea").each((i, el) => {
      const style = $(el).attr("style") || "";
      if (style.includes("border: none") || style.includes("border:none")) {
        this.addWarning(
          "1.4.11",
          "AA",
          "moderate",
          "Form control may lack visible boundary",
          `<${el.tagName.toLowerCase()}>`,
          "Ensure 3:1 contrast for control boundaries"
        );
      }
    });
  }

  check_1_4_12_TextSpacing($) {
    // Check for !important that may block text spacing
    $('[style*="!important"]').each((i, el) => {
      const style = $(el).attr("style") || "";
      if (/line-height.*!important|letter-spacing.*!important/i.test(style)) {
        this.addWarning(
          "1.4.12",
          "AA",
          "moderate",
          "Text spacing may be overridden",
          "style with !important",
          "Avoid !important on text spacing properties"
        );
      }
    });
  }

  check_1_4_13_ContentOnHoverFocus($) {
    // Check for title attributes (tooltips that may not be dismissible)
    $("[title]").each((i, el) => {
      this.addWarning(
        "1.4.13",
        "AA",
        "minor",
        "Title tooltip may not be hoverable/dismissible",
        `title="${$(el).attr("title")?.substring(0, 20)}..."`,
        "Consider custom tooltip that is hoverable and dismissible"
      );
    });
  }

  check_2_4_5_MultipleWays($) {
    const hasNav = $('nav, [role="navigation"]').length > 0;
    const hasSearch = $('[type="search"], [role="search"], .search').length > 0;
    const hasSitemap = $('a[href*="sitemap"]').length > 0;

    if (!hasNav && !hasSearch && !hasSitemap) {
      this.addWarning(
        "2.4.5",
        "AA",
        "moderate",
        "May lack multiple ways to find pages",
        "Page structure",
        "Add navigation, search, or sitemap"
      );
    }
  }

  check_2_4_6_HeadingsAndLabels($) {
    $("h1, h2, h3, h4, h5, h6").each((i, el) => {
      const text = $(el).text().trim();
      if (!text) {
        this.addIssue(
          "2.4.6",
          "AA",
          "serious",
          "Empty heading found",
          `<${el.tagName.toLowerCase()}>`,
          "Add text or remove empty heading"
        );
      }
    });
  }

  check_2_4_7_FocusVisible($) {
    $(
      '[style*="outline: none"], [style*="outline:none"], [style*="outline:0"]'
    ).each((i, el) => {
      this.addWarning(
        "2.4.7",
        "AA",
        "serious",
        "Focus indicator may be removed",
        `<${el.tagName.toLowerCase()} style="outline:none">`,
        "Provide alternative visible focus indicator"
      );
    });
  }

  check_3_1_2_LanguageOfParts($) {
    // Already handled in textContentAnalyzer
    this.addPassed(
      "3.1.2",
      "Language of parts check delegated to text analyzer"
    );
  }

  check_3_2_3_ConsistentNavigation($) {
    // Check for multiple navigation elements
    const navCount = $('nav, [role="navigation"]').length;
    if (navCount > 0) {
      this.addPassed("3.2.3", "Navigation landmarks present for consistency");
    }
  }

  check_3_2_4_ConsistentIdentification($) {
    // Check for search functionality
    const searchInputs = $(
      '[type="search"], [name="search"], [name="q"], #search, .search-input'
    ).length;
    if (searchInputs > 1) {
      this.addWarning(
        "3.2.4",
        "AA",
        "minor",
        "Multiple search inputs - ensure consistent identification",
        "Search functionality",
        "Use consistent labels and functionality"
      );
    }
  }

  check_3_3_3_ErrorSuggestion($) {
    // Check for input patterns that could provide suggestions
    $("input[pattern]").each((i, el) => {
      const $el = $(el);
      if (!$el.attr("title") && !$el.attr("aria-describedby")) {
        this.addWarning(
          "3.3.3",
          "AA",
          "moderate",
          "Pattern validation without format hint",
          `<input pattern="${$(el).attr("pattern")}">`,
          "Add title or aria-describedby with format description"
        );
      }
    });
  }

  check_3_3_4_ErrorPrevention($) {
    // Check forms that may handle legal/financial data
    $("form").each((i, el) => {
      const $form = $(el);
      const hasConfirm =
        $form.find('[name*="confirm"], .confirm, .review').length > 0;
      const action = ($form.attr("action") || "").toLowerCase();

      if (/payment|order|legal|submit|checkout/i.test(action) && !hasConfirm) {
        this.addWarning(
          "3.3.4",
          "AA",
          "moderate",
          "Form may need confirmation step",
          `<form action="${action.substring(0, 20)}...">`,
          "Add review/confirmation for legal/financial submissions"
        );
      }
    });
  }

  // ==================== WCAG 2.2 New Criteria ====================

  check_2_4_11_FocusNotObscured($) {
    // Check for sticky/fixed elements that may obscure focus
    $(
      '[style*="position: fixed"], [style*="position:fixed"], [style*="position: sticky"]'
    ).each((i, el) => {
      this.addWarning(
        "2.4.11",
        "AA",
        "moderate",
        "Fixed/sticky element may obscure focus",
        `<${el.tagName.toLowerCase()} style="position:fixed">`,
        "Ensure focused elements are not hidden behind fixed elements"
      );
    });
  }

  check_2_5_7_DraggingMovements($) {
    // Check for drag handlers
    $('[draggable="true"], [ondrag], [ondragstart]').each((i, el) => {
      this.addWarning(
        "2.5.7",
        "AA",
        "moderate",
        "Dragging functionality detected",
        `<${el.tagName.toLowerCase()} draggable>`,
        "Provide alternative single-pointer method for drag actions"
      );
    });
  }

  check_2_5_8_TargetSize($) {
    // Check small interactive elements
    $('a, button, input[type="checkbox"], input[type="radio"]').each(
      (i, el) => {
        const $el = $(el);
        const style = $el.attr("style") || "";
        const widthMatch = style.match(/width:\s*(\d+)/);
        const heightMatch = style.match(/height:\s*(\d+)/);

        if (widthMatch && heightMatch) {
          const width = parseInt(widthMatch[1]);
          const height = parseInt(heightMatch[1]);
          if (width < 24 || height < 24) {
            this.addWarning(
              "2.5.8",
              "AA",
              "moderate",
              "Target size may be too small",
              `${width}x${height}px`,
              "Ensure minimum 24x24px target size"
            );
          }
        }
      }
    );
  }

  check_3_2_6_ConsistentHelp($) {
    // Check for help mechanisms
    const hasHelp =
      $('a[href*="help"], a[href*="support"], a[href*="contact"], .help, #help')
        .length > 0;
    if (!hasHelp) {
      this.addWarning(
        "3.2.6",
        "A",
        "minor",
        "May lack consistent help mechanism",
        "Page structure",
        "Consider adding consistent help/contact link"
      );
    }
  }

  check_3_3_7_RedundantEntry($) {
    // Check for repeated form fields
    $("form").each((i, el) => {
      const $form = $(el);
      const emails = $form.find('[type="email"], [name*="email"]').length;
      const phones = $form.find('[type="tel"], [name*="phone"]').length;

      if (emails > 1 || phones > 1) {
        this.addWarning(
          "3.3.7",
          "A",
          "minor",
          "Form may require redundant entry",
          "Multiple email/phone fields",
          "Consider auto-populating repeated fields"
        );
      }
    });
  }

  check_3_3_8_AccessibleAuthentication($) {
    // Check for CAPTCHA
    $('[class*="captcha"], [id*="captcha"], [class*="recaptcha"]').each(() => {
      this.addWarning(
        "3.3.8",
        "AA",
        "moderate",
        "CAPTCHA may block accessible authentication",
        "CAPTCHA detected",
        "Provide cognitive function alternative (e.g., email verification)"
      );
    });

    // Check for password-only authentication
    const hasPasswordOnly =
      $('input[type="password"]').length > 0 &&
      $('[type="email"], [type="tel"], [name*="username"]').length === 0;
    if (hasPasswordOnly) {
      this.addWarning(
        "3.3.8",
        "AA",
        "minor",
        "Authentication may rely on cognitive function",
        "Password field only",
        "Consider passkey or magic link alternatives"
      );
    }
  }

  // ==================== Helper Methods ====================

  addIssue(criteria, level, impact, title, element, recommendation) {
    this.issueCounter++;
    this.issues.push({
      id: `wcag-${criteria}-${Date.now()}-${this.issueCounter}`,
      ruleId: `wcag-${criteria}`,
      wcagCriteria: criteria,
      wcagLevel: level,
      type: "error",
      impact,
      category: "wcag",
      title,
      element: element.substring(0, 100),
      recommendation,
      source: "wcag-rules-engine",
    });
  }

  addWarning(criteria, level, impact, title, element, recommendation) {
    this.issueCounter++;
    this.warnings.push({
      id: `wcag-${criteria}-${Date.now()}-${this.issueCounter}`,
      ruleId: `wcag-${criteria}`,
      wcagCriteria: criteria,
      wcagLevel: level,
      type: "warning",
      impact,
      category: "wcag",
      title,
      element: element.substring(0, 100),
      recommendation,
      source: "wcag-rules-engine",
    });
  }

  addPassed(criteria, description) {
    this.passed.push({ criteria, description });
  }

  generateSummary() {
    return {
      totalIssues: this.issues.length,
      totalWarnings: this.warnings.length,
      totalPassed: this.passed.length,
      byLevel: {
        A: this.issues.filter((i) => i.wcagLevel === "A").length,
        AA: this.issues.filter((i) => i.wcagLevel === "AA").length,
        AAA: this.issues.filter((i) => i.wcagLevel === "AAA").length,
      },
      byImpact: {
        critical: this.issues.filter((i) => i.impact === "critical").length,
        serious: this.issues.filter((i) => i.impact === "serious").length,
        moderate: this.issues.filter((i) => i.impact === "moderate").length,
        minor: this.issues.filter((i) => i.impact === "minor").length,
      },
    };
  }

  calculateScore() {
    let score = 100;
    this.issues.forEach((issue) => {
      switch (issue.impact) {
        case "critical":
          score -= 10;
          break;
        case "serious":
          score -= 7;
          break;
        case "moderate":
          score -= 4;
          break;
        case "minor":
          score -= 2;
          break;
      }
    });
    this.warnings.forEach(() => {
      score -= 1;
    });
    return Math.max(0, Math.min(100, score));
  }
}

module.exports = new WcagRulesEngine();

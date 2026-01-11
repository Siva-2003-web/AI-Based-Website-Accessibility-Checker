const cheerio = require("cheerio");

/**
 * ARIA Usage Validator Service
 * Validates ARIA attributes, roles, and relationships
 */
class AriaValidator {
  constructor() {
    // ARIA roles and their requirements
    this.roleRequirements = {
      // Landmark roles
      banner: {
        allowedOn: ["header"],
        requiredChildren: [],
        requiredParent: null,
      },
      navigation: {
        allowedOn: ["nav"],
        requiredChildren: [],
        requiredParent: null,
      },
      main: { allowedOn: ["main"], requiredChildren: [], requiredParent: null },
      contentinfo: {
        allowedOn: ["footer"],
        requiredChildren: [],
        requiredParent: null,
      },
      complementary: {
        allowedOn: ["aside"],
        requiredChildren: [],
        requiredParent: null,
      },
      search: {
        allowedOn: ["form"],
        requiredChildren: [],
        requiredParent: null,
      },
      region: {
        requiresAccessibleName: true,
        requiredChildren: [],
        requiredParent: null,
      },

      // Widget roles
      button: {
        allowedOn: [
          "button",
          'input[type="button"]',
          'input[type="submit"]',
          'input[type="reset"]',
        ],
        requiredChildren: [],
        requiredParent: null,
        focusable: true,
      },
      checkbox: {
        allowedOn: ['input[type="checkbox"]'],
        requiredAttributes: ["aria-checked"],
        focusable: true,
      },
      radio: {
        allowedOn: ['input[type="radio"]'],
        requiredAttributes: ["aria-checked"],
        requiredParent: "radiogroup",
        focusable: true,
      },
      radiogroup: {
        requiredChildren: ["radio"],
        requiresAccessibleName: true,
      },
      textbox: {
        allowedOn: [
          'input[type="text"]',
          'input[type="email"]',
          'input[type="tel"]',
          'input[type="url"]',
          "textarea",
        ],
        focusable: true,
      },
      combobox: {
        requiredAttributes: ["aria-expanded"],
        focusable: true,
      },
      listbox: {
        requiredChildren: ["option"],
        focusable: true,
      },
      option: {
        requiredParent: "listbox",
        requiredAttributes: ["aria-selected"],
      },
      slider: {
        requiredAttributes: ["aria-valuenow", "aria-valuemin", "aria-valuemax"],
        focusable: true,
      },
      spinbutton: {
        requiredAttributes: ["aria-valuenow", "aria-valuemin", "aria-valuemax"],
        focusable: true,
      },
      progressbar: {
        requiredAttributes: ["aria-valuenow", "aria-valuemin", "aria-valuemax"],
      },
      scrollbar: {
        requiredAttributes: [
          "aria-valuenow",
          "aria-valuemin",
          "aria-valuemax",
          "aria-orientation",
          "aria-controls",
        ],
      },
      tab: {
        requiredParent: "tablist",
        requiredAttributes: ["aria-selected"],
        focusable: true,
      },
      tabpanel: {
        requiredAttributes: [],
      },
      tablist: {
        requiredChildren: ["tab"],
      },
      menu: {
        requiredChildren: ["menuitem", "menuitemcheckbox", "menuitemradio"],
      },
      menuitem: {
        requiredParent: "menu",
        focusable: true,
      },
      menubar: {
        requiredChildren: ["menuitem"],
      },
      dialog: {
        requiresAccessibleName: true,
        focusable: true,
      },
      alertdialog: {
        requiresAccessibleName: true,
        focusable: true,
      },
      tree: {
        requiredChildren: ["treeitem"],
      },
      treeitem: {
        requiredParent: "tree",
      },
      grid: {
        requiredChildren: ["row"],
        requiresAccessibleName: true,
      },
      row: {
        requiredParent: "grid",
        requiredChildren: ["gridcell", "columnheader", "rowheader"],
      },
      gridcell: {
        requiredParent: "row",
      },
      treegrid: {
        requiredChildren: ["row"],
        requiresAccessibleName: true,
      },
      tooltip: {},
      status: {
        implicitAriaLive: "polite",
      },
      alert: {
        implicitAriaLive: "assertive",
      },
      log: {
        implicitAriaLive: "polite",
      },
      marquee: {
        implicitAriaLive: "off",
      },
      timer: {
        implicitAriaLive: "off",
      },
      application: {
        requiresAccessibleName: true,
      },
      document: {},
      article: {},
      feed: {
        requiredChildren: ["article"],
      },
      figure: {},
      img: {
        requiresAccessibleName: true,
      },
      list: {
        requiredChildren: ["listitem"],
      },
      listitem: {
        requiredParent: "list",
      },
      table: {
        requiredChildren: ["row"],
      },
      cell: {
        requiredParent: "row",
      },
      columnheader: {
        requiredParent: "row",
      },
      rowheader: {
        requiredParent: "row",
      },
      heading: {
        requiredAttributes: ["aria-level"],
      },
      link: {
        focusable: true,
      },
      separator: {},
      toolbar: {},
    };

    // Valid ARIA states and properties
    this.validAriaAttributes = new Set([
      "aria-activedescendant",
      "aria-atomic",
      "aria-autocomplete",
      "aria-busy",
      "aria-checked",
      "aria-colcount",
      "aria-colindex",
      "aria-colspan",
      "aria-controls",
      "aria-current",
      "aria-describedby",
      "aria-description",
      "aria-details",
      "aria-disabled",
      "aria-dropeffect",
      "aria-errormessage",
      "aria-expanded",
      "aria-flowto",
      "aria-grabbed",
      "aria-haspopup",
      "aria-hidden",
      "aria-invalid",
      "aria-keyshortcuts",
      "aria-label",
      "aria-labelledby",
      "aria-level",
      "aria-live",
      "aria-modal",
      "aria-multiline",
      "aria-multiselectable",
      "aria-orientation",
      "aria-owns",
      "aria-placeholder",
      "aria-posinset",
      "aria-pressed",
      "aria-readonly",
      "aria-relevant",
      "aria-required",
      "aria-roledescription",
      "aria-rowcount",
      "aria-rowindex",
      "aria-rowspan",
      "aria-selected",
      "aria-setsize",
      "aria-sort",
      "aria-valuemax",
      "aria-valuemin",
      "aria-valuenow",
      "aria-valuetext",
    ]);

    // ARIA attribute value types
    this.ariaValueTypes = {
      "aria-checked": ["true", "false", "mixed"],
      "aria-current": [
        "page",
        "step",
        "location",
        "date",
        "time",
        "true",
        "false",
      ],
      "aria-disabled": ["true", "false"],
      "aria-expanded": ["true", "false", "undefined"],
      "aria-grabbed": ["true", "false", "undefined"],
      "aria-haspopup": [
        "true",
        "false",
        "menu",
        "listbox",
        "tree",
        "grid",
        "dialog",
      ],
      "aria-hidden": ["true", "false"],
      "aria-invalid": ["true", "false", "grammar", "spelling"],
      "aria-live": ["assertive", "off", "polite"],
      "aria-modal": ["true", "false"],
      "aria-multiline": ["true", "false"],
      "aria-multiselectable": ["true", "false"],
      "aria-orientation": ["horizontal", "vertical", "undefined"],
      "aria-pressed": ["true", "false", "mixed", "undefined"],
      "aria-readonly": ["true", "false"],
      "aria-relevant": [
        "additions",
        "additions text",
        "all",
        "removals",
        "text",
      ],
      "aria-required": ["true", "false"],
      "aria-selected": ["true", "false", "undefined"],
      "aria-sort": ["ascending", "descending", "none", "other"],
    };

    // Implicit roles for native elements
    this.implicitRoles = {
      "a[href]": "link",
      article: "article",
      aside: "complementary",
      button: "button",
      details: "group",
      dialog: "dialog",
      footer: "contentinfo",
      form: "form",
      h1: "heading",
      h2: "heading",
      h3: "heading",
      h4: "heading",
      h5: "heading",
      h6: "heading",
      header: "banner",
      hr: "separator",
      "img[alt]": "img",
      'input[type="button"]': "button",
      'input[type="checkbox"]': "checkbox",
      'input[type="email"]': "textbox",
      'input[type="number"]': "spinbutton",
      'input[type="radio"]': "radio",
      'input[type="range"]': "slider",
      'input[type="search"]': "searchbox",
      'input[type="text"]': "textbox",
      li: "listitem",
      main: "main",
      nav: "navigation",
      ol: "list",
      option: "option",
      progress: "progressbar",
      "section[aria-label]": "region",
      "section[aria-labelledby]": "region",
      select: "listbox",
      summary: "button",
      table: "table",
      tbody: "rowgroup",
      td: "cell",
      textarea: "textbox",
      tfoot: "rowgroup",
      th: "columnheader",
      thead: "rowgroup",
      tr: "row",
      ul: "list",
    };
  }

  /**
   * Analyze HTML for ARIA issues
   */
  async analyze(html) {
    const $ = cheerio.load(html);
    const issues = [];
    const warnings = [];
    const passed = [];

    // Check all elements with ARIA attributes
    const ariaElements = this.getAriaElements($);

    // Check all elements with roles
    const roleElements = $("[role]");

    // Validate each ARIA attribute
    ariaElements.forEach(({ element, attributes }) => {
      const attrIssues = this.validateAriaAttributes($, element, attributes);
      issues.push(...attrIssues.issues);
      warnings.push(...attrIssues.warnings);
    });

    // Validate each role
    roleElements.each((index, element) => {
      const roleIssues = this.validateRole($, element);
      issues.push(...roleIssues.issues);
      warnings.push(...roleIssues.warnings);
    });

    // Check for redundant ARIA
    const redundancyCheck = this.checkRedundantAria($);
    warnings.push(...redundancyCheck.warnings);

    // Check for missing required ARIA
    const missingCheck = this.checkMissingRequiredAria($);
    issues.push(...missingCheck.issues);
    warnings.push(...missingCheck.warnings);

    // Check ARIA relationships
    const relationshipCheck = this.checkAriaRelationships($);
    issues.push(...relationshipCheck.issues);
    warnings.push(...relationshipCheck.warnings);

    // Check ARIA hidden usage
    const hiddenCheck = this.checkAriaHidden($);
    issues.push(...hiddenCheck.issues);
    warnings.push(...hiddenCheck.warnings);

    // Check ARIA live regions
    const liveRegionCheck = this.checkLiveRegions($);
    warnings.push(...liveRegionCheck.warnings);

    // Generate summary
    const summary = this.generateSummary($, issues, warnings);

    return {
      ariaElements: ariaElements.length,
      roleElements: roleElements.length,
      issues,
      warnings,
      passed,
      summary,
      score: this.calculateScore(issues, warnings),
    };
  }

  /**
   * Get all elements with ARIA attributes
   */
  getAriaElements($) {
    const elements = [];

    $("*").each((index, element) => {
      const $el = $(element);
      const attributes = [];

      // Get all aria-* attributes
      const attribs = element.attribs || {};
      for (const attr in attribs) {
        if (attr.startsWith("aria-") || attr === "role") {
          attributes.push({
            name: attr,
            value: attribs[attr],
          });
        }
      }

      if (attributes.length > 0) {
        elements.push({ element, attributes });
      }
    });

    return elements;
  }

  /**
   * Validate ARIA attributes on an element
   */
  validateAriaAttributes($, element, attributes) {
    const issues = [];
    const warnings = [];
    const $el = $(element);
    const tagName = element.tagName.toLowerCase();

    attributes.forEach(({ name, value }) => {
      if (name === "role") return; // Handle separately

      // Check if valid ARIA attribute
      if (!this.validAriaAttributes.has(name)) {
        issues.push({
          ruleId: "aria-valid-attr",
          type: "error",
          impact: "critical",
          category: "aria",
          title: "Invalid ARIA attribute",
          description: `"${name}" is not a valid ARIA attribute`,
          element: `<${tagName} ${name}="${value}">`,
          recommendation: "Remove or correct the ARIA attribute",
          wcagCriteria: "4.1.2",
          wcagLevel: "A",
        });
        return;
      }

      // Check value validity
      if (this.ariaValueTypes[name]) {
        const validValues = this.ariaValueTypes[name];
        if (
          !validValues.includes(value.toLowerCase()) &&
          !["undefined", ""].includes(value.toLowerCase())
        ) {
          issues.push({
            ruleId: "aria-valid-attr-value",
            type: "error",
            impact: "critical",
            category: "aria",
            title: "Invalid ARIA attribute value",
            description: `"${value}" is not valid for ${name}. Expected: ${validValues.join(
              ", "
            )}`,
            element: `<${tagName} ${name}="${value}">`,
            recommendation: `Use one of: ${validValues.join(", ")}`,
            wcagCriteria: "4.1.2",
            wcagLevel: "A",
          });
        }
      }

      // Check numeric values
      if (
        [
          "aria-level",
          "aria-posinset",
          "aria-setsize",
          "aria-colcount",
          "aria-colindex",
          "aria-colspan",
          "aria-rowcount",
          "aria-rowindex",
          "aria-rowspan",
        ].includes(name)
      ) {
        if (!/^\d+$/.test(value)) {
          issues.push({
            ruleId: "aria-valid-attr-value",
            type: "error",
            impact: "serious",
            category: "aria",
            title: "Invalid ARIA numeric value",
            description: `${name} requires a positive integer, got "${value}"`,
            element: `<${tagName}>`,
            wcagCriteria: "4.1.2",
            wcagLevel: "A",
          });
        }
      }

      // Check for empty values on required attributes
      if (
        value === "" &&
        ["aria-label", "aria-labelledby", "aria-describedby"].includes(name)
      ) {
        warnings.push({
          ruleId: "aria-empty-value",
          type: "warning",
          impact: "moderate",
          category: "aria",
          title: "Empty ARIA attribute value",
          description: `${name} has an empty value`,
          element: `<${tagName}>`,
          recommendation: "Provide a value or remove the attribute",
        });
      }
    });

    return { issues, warnings };
  }

  /**
   * Validate role on an element
   */
  validateRole($, element) {
    const issues = [];
    const warnings = [];
    const $el = $(element);
    const tagName = element.tagName.toLowerCase();
    const role = $el.attr("role");

    if (!role) return { issues, warnings };

    const roleReqs = this.roleRequirements[role];

    // Check if role exists
    if (!roleReqs && role !== "presentation" && role !== "none") {
      issues.push({
        ruleId: "aria-roles",
        type: "error",
        impact: "critical",
        category: "aria",
        title: "Invalid ARIA role",
        description: `"${role}" is not a valid ARIA role`,
        element: `<${tagName} role="${role}">`,
        recommendation: "Use a valid ARIA role from the specification",
        wcagCriteria: "4.1.2",
        wcagLevel: "A",
      });
      return { issues, warnings };
    }

    if (!roleReqs) return { issues, warnings };

    // Check required attributes
    if (roleReqs.requiredAttributes) {
      roleReqs.requiredAttributes.forEach((attr) => {
        if (!$el.attr(attr)) {
          issues.push({
            ruleId: "aria-required-attr",
            type: "error",
            impact: "critical",
            category: "aria",
            title: "Required ARIA attribute missing",
            description: `Role "${role}" requires the ${attr} attribute`,
            element: `<${tagName} role="${role}">`,
            recommendation: `Add ${attr} attribute to the element`,
            wcagCriteria: "4.1.2",
            wcagLevel: "A",
          });
        }
      });
    }

    // Check accessible name requirement
    if (roleReqs.requiresAccessibleName) {
      const hasName =
        $el.attr("aria-label") ||
        $el.attr("aria-labelledby") ||
        $el.text().trim();

      if (!hasName) {
        issues.push({
          ruleId: "aria-accessible-name",
          type: "error",
          impact: "serious",
          category: "aria",
          title: "Element with role requires accessible name",
          description: `Role "${role}" requires an accessible name via aria-label, aria-labelledby, or text content`,
          element: `<${tagName} role="${role}">`,
          recommendation: "Add aria-label or aria-labelledby",
          wcagCriteria: "4.1.2",
          wcagLevel: "A",
        });
      }
    }

    // Check required parent
    if (roleReqs.requiredParent) {
      const parent = $el.parent();
      const parentRole =
        parent.attr("role") || this.getImplicitRole($, parent[0]);

      if (parentRole !== roleReqs.requiredParent) {
        issues.push({
          ruleId: "aria-required-parent",
          type: "error",
          impact: "critical",
          category: "aria",
          title: "Required parent role missing",
          description: `Role "${role}" must be contained in an element with role="${roleReqs.requiredParent}"`,
          element: `<${tagName} role="${role}">`,
          recommendation: `Wrap in an element with role="${roleReqs.requiredParent}"`,
          wcagCriteria: "4.1.2",
          wcagLevel: "A",
        });
      }
    }

    // Check required children
    if (roleReqs.requiredChildren && roleReqs.requiredChildren.length > 0) {
      const children = $el.find("[role]");
      const childRoles = children
        .map((i, child) => $(child).attr("role"))
        .get();

      const hasRequiredChild = roleReqs.requiredChildren.some((reqChild) =>
        childRoles.includes(reqChild)
      );

      if (!hasRequiredChild && $el.children().length > 0) {
        warnings.push({
          ruleId: "aria-required-children",
          type: "warning",
          impact: "moderate",
          category: "aria",
          title: "Expected child roles not found",
          description: `Role "${role}" expects children with role: ${roleReqs.requiredChildren.join(
            " or "
          )}`,
          element: `<${tagName} role="${role}">`,
          recommendation: `Add children with appropriate roles`,
        });
      }
    }

    // Check focusability
    if (roleReqs.focusable) {
      const tabindex = $el.attr("tabindex");
      const isNativelyFocusable = [
        "a",
        "button",
        "input",
        "select",
        "textarea",
      ].includes(tagName);

      if (!isNativelyFocusable && tabindex === undefined) {
        warnings.push({
          ruleId: "aria-focusable",
          type: "warning",
          impact: "serious",
          category: "aria",
          title: "Interactive role may not be focusable",
          description: `Role "${role}" is interactive but element may not be keyboard focusable`,
          element: `<${tagName} role="${role}">`,
          recommendation: 'Add tabindex="0" to make the element focusable',
        });
      }
    }

    return { issues, warnings };
  }

  /**
   * Check for redundant ARIA
   */
  checkRedundantAria($) {
    const warnings = [];

    // Check for redundant roles on native elements
    for (const [selector, implicitRole] of Object.entries(this.implicitRoles)) {
      $(selector.split("[")[0]).each((i, element) => {
        const $el = $(element);
        const explicitRole = $el.attr("role");

        if (explicitRole && explicitRole === implicitRole) {
          warnings.push({
            ruleId: "aria-redundant-role",
            type: "warning",
            impact: "minor",
            category: "aria",
            title: "Redundant ARIA role",
            description: `<${element.tagName.toLowerCase()}> has implicit role="${implicitRole}", explicit role is redundant`,
            element: `<${element.tagName.toLowerCase()} role="${explicitRole}">`,
            recommendation: "Remove the redundant role attribute",
          });
        }
      });
    }

    // Check for aria-label on elements that already have visible text
    $("[aria-label]").each((i, element) => {
      const $el = $(element);
      const visibleText = $el.text().trim();
      const ariaLabel = $el.attr("aria-label");

      if (visibleText && visibleText === ariaLabel) {
        warnings.push({
          ruleId: "aria-redundant-label",
          type: "warning",
          impact: "minor",
          category: "aria",
          title: "Redundant aria-label",
          description: "aria-label duplicates the visible text content",
          recommendation: "Remove aria-label if visible text is sufficient",
        });
      }
    });

    return { warnings };
  }

  /**
   * Check for missing required ARIA
   */
  checkMissingRequiredAria($) {
    const issues = [];
    const warnings = [];

    // Check form inputs without labels
    $("input, select, textarea").each((i, element) => {
      const $el = $(element);
      const type = $el.attr("type");

      if (type === "hidden" || type === "submit" || type === "button") return;

      const id = $el.attr("id");
      const ariaLabel = $el.attr("aria-label");
      const ariaLabelledby = $el.attr("aria-labelledby");
      const hasLabel = id && $(`label[for="${id}"]`).length > 0;
      const hasParentLabel = $el.closest("label").length > 0;

      if (!hasLabel && !hasParentLabel && !ariaLabel && !ariaLabelledby) {
        issues.push({
          ruleId: "aria-input-label",
          type: "error",
          impact: "critical",
          category: "aria",
          title: "Form input missing accessible label",
          description: `<${element.tagName.toLowerCase()}> lacks an accessible name`,
          element: `<${element.tagName.toLowerCase()} type="${
            type || "text"
          }">`,
          recommendation: "Add a <label>, aria-label, or aria-labelledby",
          wcagCriteria: "1.3.1",
          wcagLevel: "A",
        });
      }
    });

    // Check images without alt
    $("img").each((i, element) => {
      const $el = $(element);
      const alt = $el.attr("alt");
      const role = $el.attr("role");
      const ariaLabel = $el.attr("aria-label");
      const ariaLabelledby = $el.attr("aria-labelledby");
      const ariaHidden = $el.attr("aria-hidden");

      if (
        alt === undefined &&
        !ariaLabel &&
        !ariaLabelledby &&
        role !== "presentation" &&
        role !== "none" &&
        ariaHidden !== "true"
      ) {
        issues.push({
          ruleId: "aria-img-alt",
          type: "error",
          impact: "critical",
          category: "aria",
          title: "Image missing accessible name",
          description: "Image has no alt text or ARIA label",
          element: `<img src="${($el.attr("src") || "").substring(0, 30)}...">`,
          recommendation:
            'Add alt attribute, aria-label, or role="presentation" if decorative',
          wcagCriteria: "1.1.1",
          wcagLevel: "A",
        });
      }
    });

    return { issues, warnings };
  }

  /**
   * Check ARIA relationships
   */
  checkAriaRelationships($) {
    const issues = [];
    const warnings = [];
    const idRefAttributes = [
      "aria-labelledby",
      "aria-describedby",
      "aria-controls",
      "aria-owns",
      "aria-flowto",
      "aria-activedescendant",
      "aria-details",
      "aria-errormessage",
    ];

    idRefAttributes.forEach((attr) => {
      $(`[${attr}]`).each((i, element) => {
        const $el = $(element);
        const idRefs = $el.attr(attr).split(/\s+/);

        idRefs.forEach((id) => {
          if (id && !$(`#${id}`).length) {
            issues.push({
              ruleId: "aria-valid-id-ref",
              type: "error",
              impact: "serious",
              category: "aria",
              title: "ARIA reference target does not exist",
              description: `${attr} references id="${id}" which does not exist`,
              element: `<${element.tagName.toLowerCase()} ${attr}="${id}">`,
              recommendation: "Ensure the referenced ID exists in the document",
              wcagCriteria: "4.1.2",
              wcagLevel: "A",
            });
          }
        });
      });
    });

    // Check bidirectional relationships
    $("[aria-controls]").each((i, element) => {
      const $el = $(element);
      const controlsId = $el.attr("aria-controls");
      const controlled = $(`#${controlsId}`);

      if (controlled.length > 0) {
        const expandedRole = $el.attr("role");
        const controlledRole = controlled.attr("role");

        // Check for expected role combinations
        if (expandedRole === "tab" && controlledRole !== "tabpanel") {
          warnings.push({
            ruleId: "aria-relationship-mismatch",
            type: "warning",
            impact: "moderate",
            category: "aria",
            title: "Unexpected role relationship",
            description: "Tab element controls a non-tabpanel element",
            recommendation: "Ensure tab controls a tabpanel",
          });
        }
      }
    });

    return { issues, warnings };
  }

  /**
   * Check aria-hidden usage
   */
  checkAriaHidden($) {
    const issues = [];
    const warnings = [];

    $('[aria-hidden="true"]').each((i, element) => {
      const $el = $(element);
      const tagName = element.tagName.toLowerCase();

      // Check if aria-hidden is on focusable elements
      if (
        $el.is(
          'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ) {
        issues.push({
          ruleId: "aria-hidden-focusable",
          type: "error",
          impact: "serious",
          category: "aria",
          title: "Focusable element hidden from assistive technology",
          description: `<${tagName}> with aria-hidden="true" is still focusable`,
          element: `<${tagName} aria-hidden="true">`,
          recommendation: 'Add tabindex="-1" or remove from tab order',
          wcagCriteria: "4.1.2",
          wcagLevel: "A",
        });
      }

      // Check if contains focusable descendants
      const focusableDescendants = $el.find(
        'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusableDescendants.length > 0) {
        issues.push({
          ruleId: "aria-hidden-contains-focusable",
          type: "error",
          impact: "serious",
          category: "aria",
          title: "Hidden container contains focusable elements",
          description: `Element with aria-hidden="true" contains ${focusableDescendants.length} focusable descendant(s)`,
          element: `<${tagName} aria-hidden="true">`,
          recommendation:
            'Remove focusable elements from hidden container or add tabindex="-1"',
          wcagCriteria: "4.1.2",
          wcagLevel: "A",
        });
      }
    });

    // Check for aria-hidden on body (very bad)
    if ($('body[aria-hidden="true"]').length > 0) {
      issues.push({
        ruleId: "aria-hidden-body",
        type: "error",
        impact: "critical",
        category: "aria",
        title: "Body is hidden from assistive technology",
        description: 'The entire page is hidden with aria-hidden="true"',
        recommendation: "Remove aria-hidden from body element",
        wcagCriteria: "4.1.2",
        wcagLevel: "A",
      });
    }

    return { issues, warnings };
  }

  /**
   * Check live regions
   */
  checkLiveRegions($) {
    const warnings = [];

    // Check for aria-live on potential status messages
    const statusElements = $(
      '[role="status"], [role="alert"], [role="log"], [aria-live]'
    );

    if (statusElements.length === 0) {
      // Check if there are elements that might need aria-live
      const errorMessages = $(
        ".error, .alert, .notification, .message, .toast"
      );

      if (errorMessages.length > 0) {
        warnings.push({
          ruleId: "aria-live-missing",
          type: "warning",
          impact: "moderate",
          category: "aria",
          title: "Dynamic content may need aria-live",
          description:
            "Found elements that might display dynamic content without aria-live",
          recommendation:
            'Add aria-live="polite" or role="status" for dynamic updates',
        });
      }
    }

    // Check for aria-live="assertive" usage
    $('[aria-live="assertive"]').each((i, element) => {
      warnings.push({
        ruleId: "aria-live-assertive",
        type: "warning",
        impact: "minor",
        category: "aria",
        title: "Assertive live region found",
        description: 'aria-live="assertive" interrupts the user immediately',
        recommendation:
          'Use aria-live="polite" unless the content is urgent (like errors)',
      });
    });

    return { warnings };
  }

  /**
   * Get implicit role for an element
   */
  getImplicitRole($, element) {
    if (!element) return null;

    const tagName = element.tagName.toLowerCase();

    for (const [selector, role] of Object.entries(this.implicitRoles)) {
      const baseTag = selector.split("[")[0];
      if (baseTag === tagName) {
        return role;
      }
    }
    return null;
  }

  /**
   * Generate summary
   */
  generateSummary($, issues, warnings) {
    return {
      totalAriaElements: $(
        "[role], [aria-label], [aria-labelledby], [aria-describedby]"
      ).length,
      totalRoles: $("[role]").length,
      totalIssues: issues.length,
      totalWarnings: warnings.length,
      criticalIssues: issues.filter((i) => i.impact === "critical").length,
      seriousIssues: issues.filter((i) => i.impact === "serious").length,
      byCategory: {
        invalidAttrs: issues.filter((i) => i.ruleId.includes("valid-attr"))
          .length,
        missingAttrs: issues.filter((i) => i.ruleId.includes("required"))
          .length,
        relationships: issues.filter(
          (i) => i.ruleId.includes("ref") || i.ruleId.includes("relationship")
        ).length,
        hiddenIssues: issues.filter((i) => i.ruleId.includes("hidden")).length,
      },
    };
  }

  /**
   * Calculate score
   */
  calculateScore(issues, warnings) {
    if (issues.length === 0 && warnings.length === 0) return 100;

    let score = 100;
    const criticalCount = issues.filter((i) => i.impact === "critical").length;
    const seriousCount = issues.filter((i) => i.impact === "serious").length;
    const moderateCount = issues.filter((i) => i.impact === "moderate").length;
    const minorCount = issues.filter((i) => i.impact === "minor").length;

    // More reasonable penalties
    score -= criticalCount * 8;
    score -= seriousCount * 5;
    score -= moderateCount * 3;
    score -= minorCount * 1;
    score -= warnings.length * 0.5;

    return Math.max(0, Math.min(100, Math.round(score)));
  }
}

module.exports = new AriaValidator();

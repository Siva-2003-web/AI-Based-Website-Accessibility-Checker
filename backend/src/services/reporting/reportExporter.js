const PDFDocument = require("pdfkit");
const { Parser } = require("json2csv");
const Handlebars = require("handlebars");
const fs = require("fs").promises;
const path = require("path");

/**
 * Report Exporter Service
 * Exports reports in PDF, JSON, CSV, and HTML formats
 */
class ReportExporter {
  constructor() {
    this.outputDir = path.join(__dirname, "../../../exports");
    this.templatesDir = path.join(__dirname, "../../templates");
    this.ensureDirectories();
    this.registerHandlebarsHelpers();
  }

  async ensureDirectories() {
    try {
      await fs.mkdir(this.outputDir, { recursive: true });
      await fs.mkdir(this.templatesDir, { recursive: true });
    } catch (error) {
      // Directories may already exist
    }
  }

  registerHandlebarsHelpers() {
    Handlebars.registerHelper("eq", (a, b) => a === b);
    Handlebars.registerHelper("gt", (a, b) => a > b);
    Handlebars.registerHelper("lt", (a, b) => a < b);
    Handlebars.registerHelper("formatDate", (date) =>
      new Date(date).toLocaleDateString()
    );
    Handlebars.registerHelper(
      "capitalize",
      (str) => str?.charAt(0).toUpperCase() + str?.slice(1)
    );
    Handlebars.registerHelper("truncate", (str, len) =>
      str?.length > len ? str.substring(0, len) + "..." : str
    );
    Handlebars.registerHelper("scoreColor", (score) => {
      if (score >= 80) return "#22c55e";
      if (score >= 60) return "#f59e0b";
      return "#ef4444";
    });
    Handlebars.registerHelper("impactBadge", (impact) => {
      const colors = {
        critical: "#dc2626",
        serious: "#ea580c",
        moderate: "#ca8a04",
        minor: "#16a34a",
      };
      return colors[impact] || "#6b7280";
    });
  }

  /**
   * Export report to specified format
   */
  async exportReport(report, format, options = {}) {
    const filename = options.filename || `accessibility-report-${Date.now()}`;

    switch (format.toLowerCase()) {
      case "pdf":
        return await this.exportToPdf(report, filename, options);
      case "json":
        return await this.exportToJson(report, filename, options);
      case "csv":
        return await this.exportToCsv(report, filename, options);
      case "html":
        return await this.exportToHtml(report, filename, options);
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }

  /**
   * Export to PDF
   */
  async exportToPdf(report, filename, options = {}) {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: "A4",
        margin: 50,
        info: {
          Title: `Accessibility Report - ${report.meta.url}`,
          Author: report.meta.auditor,
          Subject: "Web Accessibility Audit Report",
          Keywords: "accessibility, WCAG, audit, report",
        },
      });

      const filePath = path.join(this.outputDir, `${filename}.pdf`);
      const writeStream = require("fs").createWriteStream(filePath);

      doc.pipe(writeStream);

      // Header
      this.addPdfHeader(doc, report);

      // Executive Summary
      this.addPdfExecutiveSummary(doc, report);

      // Score Overview
      this.addPdfScoreOverview(doc, report);

      // WCAG Compliance
      this.addPdfCompliance(doc, report);

      // Category Breakdown
      this.addPdfCategoryBreakdown(doc, report);

      // Issues Summary
      this.addPdfIssuesSummary(doc, report, options);

      // Recommendations
      this.addPdfRecommendations(doc, report);

      // Footer
      this.addPdfFooter(doc, report);

      doc.end();

      writeStream.on("finish", () => {
        resolve({
          format: "pdf",
          filePath,
          filename: `${filename}.pdf`,
          size: null,
        });
      });

      writeStream.on("error", reject);
    });
  }

  addPdfHeader(doc, report) {
    // Logo placeholder
    doc
      .fontSize(24)
      .fillColor("#1e40af")
      .text("Accessibility Audit Report", { align: "center" });
    doc.moveDown(0.5);

    doc
      .fontSize(12)
      .fillColor("#6b7280")
      .text(report.meta.url, { align: "center" });
    doc
      .fontSize(10)
      .text(
        `Generated: ${new Date(report.meta.generatedAt).toLocaleDateString()}`,
        { align: "center" }
      );
    doc.moveDown(2);

    // Horizontal line
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke("#e5e7eb");
    doc.moveDown();
  }

  addPdfExecutiveSummary(doc, report) {
    const summary = report.summary;

    doc
      .fontSize(16)
      .fillColor("#1f2937")
      .text("Executive Summary", { underline: true });
    doc.moveDown(0.5);

    // Score box
    const scoreColor =
      summary.overallScore >= 80
        ? "#22c55e"
        : summary.overallScore >= 60
        ? "#f59e0b"
        : "#ef4444";

    doc
      .fontSize(48)
      .fillColor(scoreColor)
      .text(summary.overallScore, { continued: true });
    doc.fontSize(16).fillColor("#6b7280").text("/100");
    doc
      .fontSize(14)
      .fillColor(scoreColor)
      .text(`Grade: ${summary.grade.letter} - ${summary.grade.description}`);
    doc.moveDown();

    // Summary stats
    doc.fontSize(11).fillColor("#4b5563");
    doc.text(`Status: ${summary.statusDescription}`);
    doc.text(
      `Total Issues: ${summary.totalIssues} (${summary.criticalIssues} critical, ${summary.seriousIssues} serious)`
    );
    doc.text(
      `WCAG Level A: ${summary.wcagCompliance.levelA} | Level AA: ${summary.wcagCompliance.levelAA}`
    );
    doc.text(`Estimated Fix Time: ${summary.estimatedFixTime}`);
    doc.moveDown(2);
  }

  addPdfScoreOverview(doc, report) {
    doc
      .fontSize(16)
      .fillColor("#1f2937")
      .text("Score Overview", { underline: true });
    doc.moveDown(0.5);

    const categories = report.scores.categories;
    for (const [name, data] of Object.entries(categories)) {
      const scoreColor =
        data.score >= 80 ? "#22c55e" : data.score >= 60 ? "#f59e0b" : "#ef4444";
      doc
        .fontSize(11)
        .fillColor("#4b5563")
        .text(`${this.capitalize(name)}: `, { continued: true });
      doc.fillColor(scoreColor).text(`${data.score}/100`, { continued: true });
      doc.fillColor("#9ca3af").text(` (${data.issues} issues)`);
    }
    doc.moveDown(2);
  }

  addPdfCompliance(doc, report) {
    doc
      .fontSize(16)
      .fillColor("#1f2937")
      .text("WCAG Compliance", { underline: true });
    doc.moveDown(0.5);

    const compliance = report.wcagCompliance;

    doc.fontSize(11).fillColor("#4b5563");
    doc.text(`Level A: ${compliance.summary.levelA}`, { continued: true });
    doc
      .fillColor(
        compliance.summary.levelA === "Compliant" ? "#22c55e" : "#ef4444"
      )
      .text(` (${compliance.details.levelA.issueCount} issues)`);

    doc
      .fillColor("#4b5563")
      .text(`Level AA: ${compliance.summary.levelAA}`, { continued: true });
    doc
      .fillColor(
        compliance.summary.levelAA === "Compliant" ? "#22c55e" : "#ef4444"
      )
      .text(` (${compliance.details.levelAA.issueCount} issues)`);

    if (compliance.details.levelA.failingCriteria.length > 0) {
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor("#6b7280").text("Failing Criteria:");
      compliance.details.levelA.failingCriteria.slice(0, 5).forEach((c) => {
        doc.text(`  • ${c.criteria}: ${c.title}`);
      });
    }
    doc.moveDown(2);
  }

  addPdfCategoryBreakdown(doc, report) {
    // Check if we need a new page
    if (doc.y > 650) doc.addPage();

    doc
      .fontSize(16)
      .fillColor("#1f2937")
      .text("Category Breakdown", { underline: true });
    doc.moveDown(0.5);

    for (const [category, data] of Object.entries(report.categoryBreakdown)) {
      const scoreColor =
        data.score >= 80 ? "#22c55e" : data.score >= 60 ? "#f59e0b" : "#ef4444";

      doc.fontSize(12).fillColor("#374151").text(this.capitalize(category));
      doc
        .fontSize(10)
        .fillColor(scoreColor)
        .text(`  Score: ${data.score}/100 | Status: ${data.status}`);
      doc
        .fillColor("#6b7280")
        .text(
          `  Issues: ${data.totalIssues} (${data.criticalIssues} critical)`
        );
      doc.moveDown(0.5);
    }
    doc.moveDown();
  }

  addPdfIssuesSummary(doc, report, options) {
    if (doc.y > 600) doc.addPage();

    doc
      .fontSize(16)
      .fillColor("#1f2937")
      .text("Issues Summary", { underline: true });
    doc.moveDown(0.5);

    const issues = report.issues;
    const maxIssues = options.maxIssues || 15;

    // Critical issues
    if (issues.critical?.length > 0) {
      doc.fontSize(12).fillColor("#dc2626").text("Critical Issues");
      issues.critical.slice(0, maxIssues).forEach((issue) => {
        doc.fontSize(9).fillColor("#4b5563").text(`  • ${issue.title}`);
        if (issue.element) {
          doc
            .fontSize(8)
            .fillColor("#9ca3af")
            .text(`    Element: ${issue.element.substring(0, 60)}...`);
        }
      });
      doc.moveDown(0.5);
    }

    // Serious issues
    if (issues.serious?.length > 0) {
      if (doc.y > 700) doc.addPage();
      doc.fontSize(12).fillColor("#ea580c").text("Serious Issues");
      issues.serious.slice(0, maxIssues).forEach((issue) => {
        doc.fontSize(9).fillColor("#4b5563").text(`  • ${issue.title}`);
      });
      doc.moveDown(0.5);
    }

    doc.moveDown();
  }

  addPdfRecommendations(doc, report) {
    if (doc.y > 600) doc.addPage();

    doc
      .fontSize(16)
      .fillColor("#1f2937")
      .text("Recommendations", { underline: true });
    doc.moveDown(0.5);

    const recs = report.recommendations;

    if (recs.immediate?.length > 0) {
      doc.fontSize(12).fillColor("#dc2626").text("Immediate Actions:");
      recs.immediate.forEach((rec) => {
        doc
          .fontSize(9)
          .fillColor("#4b5563")
          .text(`  • ${rec.title} (${rec.affectedCount} elements)`);
      });
      doc.moveDown(0.5);
    }

    if (recs.shortTerm?.length > 0) {
      doc.fontSize(12).fillColor("#f59e0b").text("Short-term Improvements:");
      recs.shortTerm.forEach((rec) => {
        doc.fontSize(9).fillColor("#4b5563").text(`  • ${rec.title}`);
      });
    }
    doc.moveDown();
  }

  addPdfFooter(doc, report) {
    const pageCount = doc.bufferedPageRange().count;
    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);
      doc.fontSize(8).fillColor("#9ca3af");
      doc.text(
        `Page ${i + 1} of ${pageCount} | ${report.meta.auditor} | ${
          report.meta.url
        }`,
        50,
        780,
        { align: "center", width: 495 }
      );
    }
  }

  /**
   * Export to JSON
   */
  async exportToJson(report, filename, options = {}) {
    const filePath = path.join(this.outputDir, `${filename}.json`);

    const jsonData = options.pretty
      ? JSON.stringify(report, null, 2)
      : JSON.stringify(report);

    await fs.writeFile(filePath, jsonData);

    return {
      format: "json",
      filePath,
      filename: `${filename}.json`,
      size: Buffer.byteLength(jsonData),
    };
  }

  /**
   * Export to CSV
   */
  async exportToCsv(report, filename, options = {}) {
    const filePath = path.join(this.outputDir, `${filename}.csv`);

    // Flatten issues for CSV
    const allIssues = [];
    for (const [severity, issues] of Object.entries(report.issues)) {
      if (Array.isArray(issues)) {
        issues.forEach((issue) => {
          allIssues.push({
            id: issue.id,
            severity,
            ruleId: issue.ruleId,
            title: issue.title,
            description: issue.description?.substring(0, 200),
            category: issue.category,
            wcagCriteria: issue.wcagCriteria,
            wcagLevel: issue.wcagLevel,
            element: issue.element?.substring(0, 100),
            selector: issue.selector,
            recommendation: issue.recommendation?.substring(0, 200),
            source: issue.source,
          });
        });
      }
    }

    const fields = [
      "id",
      "severity",
      "ruleId",
      "title",
      "description",
      "category",
      "wcagCriteria",
      "wcagLevel",
      "element",
      "selector",
      "recommendation",
      "source",
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(allIssues);

    await fs.writeFile(filePath, csv);

    return {
      format: "csv",
      filePath,
      filename: `${filename}.csv`,
      size: Buffer.byteLength(csv),
      rowCount: allIssues.length,
    };
  }

  /**
   * Export to HTML
   */
  async exportToHtml(report, filename, options = {}) {
    const filePath = path.join(this.outputDir, `${filename}.html`);

    const template = this.getHtmlTemplate();
    const compiledTemplate = Handlebars.compile(template);
    const html = compiledTemplate(report);

    await fs.writeFile(filePath, html);

    return {
      format: "html",
      filePath,
      filename: `${filename}.html`,
      size: Buffer.byteLength(html),
    };
  }

  /**
   * Get HTML template
   */
  getHtmlTemplate() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Accessibility Report - {{meta.url}}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; background: #f9fafb; }
    .container { max-width: 1200px; margin: 0 auto; padding: 2rem; }
    .header { text-align: center; margin-bottom: 3rem; padding: 2rem; background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; border-radius: 1rem; }
    .header h1 { font-size: 2rem; margin-bottom: 0.5rem; }
    .header .url { opacity: 0.9; }
    .header .date { font-size: 0.875rem; opacity: 0.7; }
    .score-card { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
    .score-item { background: white; padding: 1.5rem; border-radius: 0.75rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); text-align: center; }
    .score-value { font-size: 3rem; font-weight: 700; }
    .score-label { color: #6b7280; font-size: 0.875rem; }
    .score-good { color: #22c55e; }
    .score-warning { color: #f59e0b; }
    .score-bad { color: #ef4444; }
    .section { background: white; padding: 2rem; border-radius: 0.75rem; margin-bottom: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .section-title { font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid #e5e7eb; }
    .issue-list { list-style: none; }
    .issue-item { padding: 1rem; margin-bottom: 0.75rem; border-radius: 0.5rem; border-left: 4px solid; }
    .issue-critical { background: #fef2f2; border-color: #dc2626; }
    .issue-serious { background: #fff7ed; border-color: #ea580c; }
    .issue-moderate { background: #fefce8; border-color: #ca8a04; }
    .issue-minor { background: #f0fdf4; border-color: #22c55e; }
    .issue-title { font-weight: 600; margin-bottom: 0.25rem; }
    .issue-meta { font-size: 0.75rem; color: #6b7280; }
    .badge { display: inline-block; padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.75rem; font-weight: 500; }
    .badge-critical { background: #dc2626; color: white; }
    .badge-serious { background: #ea580c; color: white; }
    .badge-moderate { background: #ca8a04; color: white; }
    .badge-minor { background: #22c55e; color: white; }
    .compliance-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
    .compliance-item { text-align: center; padding: 1rem; border-radius: 0.5rem; }
    .compliance-pass { background: #dcfce7; color: #166534; }
    .compliance-fail { background: #fee2e2; color: #991b1b; }
    .recommendation-list { list-style: decimal; padding-left: 1.5rem; }
    .recommendation-list li { margin-bottom: 0.75rem; }
    .footer { text-align: center; padding: 2rem; color: #6b7280; font-size: 0.875rem; }
    @media print { body { background: white; } .section { box-shadow: none; border: 1px solid #e5e7eb; } }
  </style>
</head>
<body>
  <div class="container">
    <header class="header">
      <h1>Accessibility Audit Report</h1>
      <p class="url">{{meta.url}}</p>
      <p class="date">Generated on {{formatDate meta.generatedAt}}</p>
    </header>

    <div class="score-card">
      <div class="score-item">
        <div class="score-value {{#if (gt summary.overallScore 79)}}score-good{{else}}{{#if (gt summary.overallScore 59)}}score-warning{{else}}score-bad{{/if}}{{/if}}">
          {{summary.overallScore}}
        </div>
        <div class="score-label">Overall Score</div>
      </div>
      <div class="score-item">
        <div class="score-value">{{summary.grade.letter}}</div>
        <div class="score-label">{{summary.grade.description}}</div>
      </div>
      <div class="score-item">
        <div class="score-value score-bad">{{summary.criticalIssues}}</div>
        <div class="score-label">Critical Issues</div>
      </div>
      <div class="score-item">
        <div class="score-value">{{summary.totalIssues}}</div>
        <div class="score-label">Total Issues</div>
      </div>
    </div>

    <section class="section">
      <h2 class="section-title">Executive Summary</h2>
      <p>{{summary.statusDescription}}</p>
      <p style="margin-top: 1rem;"><strong>Page:</strong> {{summary.pageTitle}}</p>
      <p><strong>Estimated Fix Time:</strong> {{summary.estimatedFixTime}}</p>
      <p><strong>Business Impact:</strong> {{summary.businessImpact.level}} - {{summary.businessImpact.description}}</p>
    </section>

    <section class="section">
      <h2 class="section-title">WCAG Compliance</h2>
      <div class="compliance-grid">
        <div class="compliance-item {{#eq wcagCompliance.summary.levelA 'Compliant'}}compliance-pass{{else}}compliance-fail{{/eq}}">
          <strong>Level A</strong><br>{{wcagCompliance.summary.levelA}}
        </div>
        <div class="compliance-item {{#eq wcagCompliance.summary.levelAA 'Compliant'}}compliance-pass{{else}}compliance-fail{{/eq}}">
          <strong>Level AA</strong><br>{{wcagCompliance.summary.levelAA}}
        </div>
        <div class="compliance-item {{#eq wcagCompliance.summary.levelAAA 'Compliant'}}compliance-pass{{else}}compliance-fail{{/eq}}">
          <strong>Level AAA</strong><br>{{wcagCompliance.summary.levelAAA}}
        </div>
      </div>
    </section>

    <section class="section">
      <h2 class="section-title">Category Scores</h2>
      {{#each scores.categories}}
      <div style="margin-bottom: 1rem;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;">
          <span>{{capitalize @key}}</span>
          <span><strong>{{this.score}}/100</strong> ({{this.issues}} issues)</span>
        </div>
        <div style="background: #e5e7eb; border-radius: 0.25rem; height: 8px;">
          <div style="background: {{scoreColor this.score}}; width: {{this.score}}%; height: 100%; border-radius: 0.25rem;"></div>
        </div>
      </div>
      {{/each}}
    </section>

    <section class="section">
      <h2 class="section-title">Critical Issues</h2>
      {{#if issues.critical.length}}
      <ul class="issue-list">
        {{#each issues.critical}}
        <li class="issue-item issue-critical">
          <div class="issue-title">
            <span class="badge badge-critical">Critical</span>
            {{this.title}}
          </div>
          <div class="issue-meta">
            {{#if this.wcagCriteria}}WCAG {{this.wcagCriteria}} | {{/if}}
            {{this.category}}
          </div>
          {{#if this.recommendation}}<p style="margin-top: 0.5rem; font-size: 0.875rem;">Fix: {{this.recommendation}}</p>{{/if}}
        </li>
        {{/each}}
      </ul>
      {{else}}
      <p style="color: #22c55e;">✓ No critical issues found</p>
      {{/if}}
    </section>

    <section class="section">
      <h2 class="section-title">Serious Issues</h2>
      {{#if issues.serious.length}}
      <ul class="issue-list">
        {{#each issues.serious}}
        <li class="issue-item issue-serious">
          <div class="issue-title">
            <span class="badge badge-serious">Serious</span>
            {{this.title}}
          </div>
          <div class="issue-meta">
            {{#if this.wcagCriteria}}WCAG {{this.wcagCriteria}} | {{/if}}
            {{this.category}}
          </div>
        </li>
        {{/each}}
      </ul>
      {{else}}
      <p style="color: #22c55e;">✓ No serious issues found</p>
      {{/if}}
    </section>

    <section class="section">
      <h2 class="section-title">Recommendations</h2>
      {{#if recommendations.immediate.length}}
      <h3 style="color: #dc2626; margin-bottom: 0.5rem;">Immediate Actions</h3>
      <ol class="recommendation-list">
        {{#each recommendations.immediate}}
        <li><strong>{{this.title}}</strong> - {{this.affectedCount}} elements affected</li>
        {{/each}}
      </ol>
      {{/if}}
      {{#if recommendations.shortTerm.length}}
      <h3 style="color: #f59e0b; margin: 1rem 0 0.5rem;">Short-term Improvements</h3>
      <ol class="recommendation-list">
        {{#each recommendations.shortTerm}}
        <li>{{this.title}}</li>
        {{/each}}
      </ol>
      {{/if}}
    </section>

    <footer class="footer">
      <p>Report generated by {{meta.auditor}}</p>
      <p>Standard: {{meta.standard}} | Target Level: {{meta.targetLevel}}</p>
    </footer>
  </div>
</body>
</html>`;
  }

  /**
   * Export to all formats
   */
  async exportAll(report, baseFilename, options = {}) {
    const results = await Promise.all([
      this.exportToPdf(report, baseFilename, options),
      this.exportToJson(report, baseFilename, { ...options, pretty: true }),
      this.exportToCsv(report, baseFilename, options),
      this.exportToHtml(report, baseFilename, options),
    ]);

    return {
      pdf: results[0],
      json: results[1],
      csv: results[2],
      html: results[3],
    };
  }

  /**
   * Get export as buffer (for API responses)
   */
  async getExportBuffer(report, format, options = {}) {
    const result = await this.exportReport(report, format, options);
    const buffer = await fs.readFile(result.filePath);

    // Clean up temp file
    if (options.cleanup !== false) {
      await fs.unlink(result.filePath).catch(() => {});
    }

    return {
      buffer,
      filename: result.filename,
      mimeType: this.getMimeType(format),
    };
  }

  getMimeType(format) {
    const types = {
      pdf: "application/pdf",
      json: "application/json",
      csv: "text/csv",
      html: "text/html",
    };
    return types[format] || "application/octet-stream";
  }

  capitalize(str) {
    return str?.charAt(0).toUpperCase() + str?.slice(1);
  }
}

module.exports = new ReportExporter();

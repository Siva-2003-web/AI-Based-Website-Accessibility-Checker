const scoreCalculator = require("./scoreCalculator");
const reportGenerator = require("./reportGenerator");
const reportExporter = require("./reportExporter");

/**
 * Generate and export report in one call
 */
async function generateAndExport(auditData, format = "pdf", options = {}) {
  const report = reportGenerator.generateReport(auditData, options);
  const exported = await reportExporter.exportReport(report, format, options);
  return { report, exported };
}

/**
 * Generate and export to all formats
 */
async function generateAndExportAll(auditData, baseFilename, options = {}) {
  const report = reportGenerator.generateReport(auditData, options);
  const exports = await reportExporter.exportAll(report, baseFilename, options);
  return { report, exports };
}

module.exports = {
  scoreCalculator,
  reportGenerator,
  reportExporter,
  generateAndExport,
  generateAndExportAll,
};

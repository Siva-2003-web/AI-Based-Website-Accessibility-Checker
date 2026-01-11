const auditRoutes = require("./audit.routes");
const sessionRoutes = require("./session.routes");
const reportRoutes = require("./report.routes");
const exportRoutes = require("./export.routes");
const wcagRoutes = require("./wcag.routes");
const comparisonRoutes = require("./comparison.routes");
const historyRoutes = require("./history.routes");

module.exports = {
  auditRoutes,
  sessionRoutes,
  reportRoutes,
  exportRoutes,
  wcagRoutes,
  comparisonRoutes,
  historyRoutes,
};

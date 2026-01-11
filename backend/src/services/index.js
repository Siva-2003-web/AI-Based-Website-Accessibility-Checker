const auditService = require("./audit.service");
const sessionService = require("./session.service");
const reportService = require("./report.service");
const jobQueue = require("./jobQueue.service");
const enhancedQueue = require("./enhancedQueue.service");
const cacheService = require("./cache.service");
const websiteFetcher = require("./websiteFetcher.service");
const accessibilityAnalyzer = require("./accessibilityAnalyzer.service");
const auditProcessor = require("./auditProcessor.service");
const htmlStructureAnalyzer = require("./htmlStructureAnalyzer.service");
const axeAccessibility = require("./axeAccessibility.service");
const imageAnalyzer = require("./imageAnalyzer.service");
const textContentAnalyzer = require("./textContentAnalyzer.service");
const colorContrastAnalyzer = require("./colorContrastAnalyzer.service");
const keyboardNavigationAnalyzer = require("./keyboardNavigationAnalyzer.service");
const ariaValidator = require("./ariaValidator.service");
const wcagRulesEngine = require("./wcagRulesEngine.service");
const wcagReference = require("./wcagReference.service");
const comparisonService = require("./comparison.service");

// AI Services
const aiServices = require("./ai");

// Reporting Services
const reportingServices = require("./reporting");

module.exports = {
  // Core services
  auditService,
  sessionService,
  reportService,
  jobQueue,
  enhancedQueue,
  cacheService,
  websiteFetcher,

  // Analysis services
  accessibilityAnalyzer,
  auditProcessor,
  htmlStructureAnalyzer,
  axeAccessibility,
  imageAnalyzer,
  textContentAnalyzer,
  colorContrastAnalyzer,
  keyboardNavigationAnalyzer,
  ariaValidator,
  wcagRulesEngine,

  // Reference & Comparison
  wcagReference,
  comparisonService,

  // AI services
  aiServices,
  nlpService: aiServices.nlpService,
  visionService: aiServices.visionService,
  recommendationEngine: aiServices.recommendationEngine,
  initializeAIServices: aiServices.initializeAIServices,

  // Reporting services
  reportingServices,
  scoreCalculator: reportingServices.scoreCalculator,
  reportGenerator: reportingServices.reportGenerator,
  reportExporter: reportingServices.reportExporter,
  generateAndExport: reportingServices.generateAndExport,
  generateAndExportAll: reportingServices.generateAndExportAll,
};

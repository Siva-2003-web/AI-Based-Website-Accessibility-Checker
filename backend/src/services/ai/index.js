const nlpService = require("./nlpService");
const visionService = require("./visionService");
const recommendationEngine = require("./recommendationEngine");

/**
 * AI Services Configuration
 * Initialize AI services with API keys
 */
async function initializeAIServices(config = {}) {
  const results = {
    nlp: false,
    vision: false,
    recommendations: false,
  };

  // Initialize OpenAI if key provided
  if (config.openaiApiKey) {
    await nlpService.initOpenAI(config.openaiApiKey);
    await visionService.initOpenAI(config.openaiApiKey);
    await recommendationEngine.initOpenAI(config.openaiApiKey);
    results.nlp = true;
    results.vision = true;
    results.recommendations = true;
  }

  // Initialize HuggingFace if key provided
  if (config.huggingFaceApiKey) {
    await nlpService.initHuggingFace(config.huggingFaceApiKey);
    await visionService.initHuggingFace(config.huggingFaceApiKey);
    results.nlp = true;
    results.vision = true;
  }

  return results;
}

module.exports = {
  nlpService,
  visionService,
  recommendationEngine,
  initializeAIServices,
};

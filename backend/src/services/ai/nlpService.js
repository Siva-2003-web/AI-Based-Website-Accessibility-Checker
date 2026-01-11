const natural = require("natural");
const nlp = require("compromise");

/**
 * AI-Powered NLP Service
 * Provides text analysis, readability scoring, and plain-language suggestions
 * Supports both local analysis and external AI APIs (OpenAI, HuggingFace)
 */
class NlpService {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.sentenceTokenizer = new natural.SentenceTokenizer();
    this.TfIdf = natural.TfIdf;
    this.openaiClient = null;
    this.hfClient = null;

    // Cache for expensive operations
    this.analysisCache = new Map();
    this.cacheMaxSize = 100;

    // Complex word database for simplification
    this.simplifications = {
      utilize: "use",
      implement: "use",
      facilitate: "help",
      commence: "start",
      terminate: "end",
      endeavor: "try",
      ascertain: "find out",
      subsequently: "then",
      notwithstanding: "despite",
      aforementioned: "mentioned",
      approximately: "about",
      demonstrate: "show",
      establish: "set up",
      functionality: "feature",
      fundamental: "basic",
      immediately: "now",
      implement: "set up",
      incorporate: "include",
      initiate: "start",
      modification: "change",
      numerous: "many",
      obtain: "get",
      parameters: "settings",
      perform: "do",
      prioritize: "rank",
      provision: "supply",
      regarding: "about",
      requirements: "needs",
      sufficient: "enough",
      transmit: "send",
      verification: "check",
    };

    // Jargon patterns
    this.jargonPatterns = [
      { pattern: /synerg/i, suggestion: "work together" },
      { pattern: /leverage/i, suggestion: "use" },
      { pattern: /paradigm/i, suggestion: "model/approach" },
      { pattern: /scalab/i, suggestion: "can grow" },
      { pattern: /robust/i, suggestion: "strong" },
      { pattern: /holistic/i, suggestion: "complete" },
      { pattern: /proactive/i, suggestion: "taking action" },
      { pattern: /streamline/i, suggestion: "simplify" },
      { pattern: /optimize/i, suggestion: "improve" },
      { pattern: /innovative/i, suggestion: "new" },
    ];
  }

  /**
   * Initialize OpenAI client
   */
  async initOpenAI(apiKey) {
    if (!apiKey) return;
    try {
      const { OpenAI } = require("openai");
      this.openaiClient = new OpenAI({ apiKey });
    } catch (error) {
      console.error("OpenAI initialization error:", error);
    }
  }

  /**
   * Initialize HuggingFace client
   */
  async initHuggingFace(apiKey) {
    if (!apiKey) return;
    try {
      const { HfInference } = require("@huggingface/inference");
      this.hfClient = new HfInference(apiKey);
    } catch (error) {
      console.error("HuggingFace initialization error:", error);
    }
  }

  /**
   * Comprehensive text analysis
   */
  async analyzeText(text, options = {}) {
    const cacheKey = this.getCacheKey(text);
    if (this.analysisCache.has(cacheKey)) {
      return this.analysisCache.get(cacheKey);
    }

    const result = {
      readability: this.analyzeReadability(text),
      complexity: this.analyzeComplexity(text),
      suggestions: this.generateSimplificationSuggestions(text),
      sentiment: this.analyzeSentiment(text),
      keyPhrases: this.extractKeyPhrases(text),
      structure: this.analyzeStructure(text),
      accessibility: this.analyzeAccessibility(text),
    };

    // Add AI-powered analysis if available
    if (options.useAI && (this.openaiClient || this.hfClient)) {
      result.aiSuggestions = await this.getAISuggestions(text, options);
    }

    this.cacheResult(cacheKey, result);
    return result;
  }

  /**
   * Analyze readability with multiple formulas
   */
  analyzeReadability(text) {
    if (!text || text.length < 50) {
      return { score: null, message: "Insufficient text for analysis" };
    }

    const sentences = this.sentenceTokenizer.tokenize(text) || [];
    const words = this.tokenizer.tokenize(text.toLowerCase()) || [];
    const syllables = this.countSyllables(text);

    if (sentences.length === 0 || words.length === 0) {
      return { score: null, message: "Could not parse text" };
    }

    const avgWordsPerSentence = words.length / sentences.length;
    const avgSyllablesPerWord = syllables / words.length;

    // Flesch Reading Ease (0-100, higher = easier)
    const fleschScore = Math.round(
      206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord
    );

    // Flesch-Kincaid Grade Level
    const gradeLevel = Math.round(
      0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59
    );

    // Gunning Fog Index
    const complexWords = words.filter(
      (w) => this.countWordSyllables(w) >= 3
    ).length;
    const fogIndex = Math.round(
      0.4 * (avgWordsPerSentence + 100 * (complexWords / words.length))
    );

    // SMOG Index
    const smogIndex =
      sentences.length >= 30
        ? Math.round(
            1.043 * Math.sqrt(complexWords * (30 / sentences.length)) + 3.1291
          )
        : null;

    // Coleman-Liau Index
    const letters = text.replace(/[^a-zA-Z]/g, "").length;
    const colemanLiau = Math.round(
      0.0588 * ((letters / words.length) * 100) -
        0.296 * ((sentences.length / words.length) * 100) -
        15.8
    );

    // Determine difficulty level
    let difficulty, recommendation;
    if (fleschScore >= 80) {
      difficulty = "easy";
      recommendation = "Excellent! Text is easy to read.";
    } else if (fleschScore >= 60) {
      difficulty = "moderate";
      recommendation =
        "Good readability. Consider simplifying for wider audience.";
    } else if (fleschScore >= 30) {
      difficulty = "difficult";
      recommendation =
        "Text is fairly difficult. Simplify for better accessibility.";
    } else {
      difficulty = "very-difficult";
      recommendation =
        "Text is very difficult. Needs significant simplification.";
    }

    return {
      fleschScore: Math.max(0, Math.min(100, fleschScore)),
      gradeLevel: Math.max(1, Math.min(20, gradeLevel)),
      fogIndex: Math.max(1, Math.min(20, fogIndex)),
      smogIndex,
      colemanLiau: Math.max(1, Math.min(20, colemanLiau)),
      difficulty,
      recommendation,
      stats: {
        wordCount: words.length,
        sentenceCount: sentences.length,
        syllableCount: syllables,
        avgWordsPerSentence: Math.round(avgWordsPerSentence * 10) / 10,
        avgSyllablesPerWord: Math.round(avgSyllablesPerWord * 10) / 10,
        complexWordCount: complexWords,
        complexWordPercentage: Math.round((complexWords / words.length) * 100),
      },
    };
  }

  /**
   * Analyze text complexity
   */
  analyzeComplexity(text) {
    const words = this.tokenizer.tokenize(text.toLowerCase()) || [];
    const sentences = this.sentenceTokenizer.tokenize(text) || [];

    // Complex words (3+ syllables)
    const complexWords = words.filter((w) => this.countWordSyllables(w) >= 3);

    // Long sentences (25+ words)
    const longSentences = sentences.filter(
      (s) => (this.tokenizer.tokenize(s) || []).length > 25
    );

    // Passive voice detection
    const doc = nlp(text);
    const passiveCount = doc.sentences().if("#Passive").length;

    // Nominalization (verbs turned into nouns)
    const nominalizations = words.filter((w) =>
      /tion$|sion$|ment$|ness$|ity$|ance$|ence$/.test(w)
    );

    return {
      complexWords: complexWords.slice(0, 20),
      complexWordCount: complexWords.length,
      longSentences: longSentences.length,
      passiveVoiceCount: passiveCount,
      nominalizationCount: nominalizations.length,
      issues: [
        complexWords.length > words.length * 0.15 && {
          type: "complex-words",
          message: "Too many complex words",
        },
        longSentences.length > sentences.length * 0.3 && {
          type: "long-sentences",
          message: "Too many long sentences",
        },
        passiveCount > sentences.length * 0.3 && {
          type: "passive-voice",
          message: "Heavy use of passive voice",
        },
      ].filter(Boolean),
    };
  }

  /**
   * Generate plain-language suggestions
   */
  generateSimplificationSuggestions(text) {
    const suggestions = [];
    const words = this.tokenizer.tokenize(text.toLowerCase()) || [];

    // Check for complex words that can be simplified
    for (const [complex, simple] of Object.entries(this.simplifications)) {
      if (text.toLowerCase().includes(complex)) {
        suggestions.push({
          type: "word-simplification",
          original: complex,
          suggestion: simple,
          impact: "moderate",
          context: this.findContext(text, complex),
        });
      }
    }

    // Check for jargon
    for (const { pattern, suggestion } of this.jargonPatterns) {
      const match = text.match(pattern);
      if (match) {
        suggestions.push({
          type: "jargon-removal",
          original: match[0],
          suggestion,
          impact: "moderate",
          context: this.findContext(text, match[0]),
        });
      }
    }

    // Check for long sentences
    const sentences = this.sentenceTokenizer.tokenize(text) || [];
    sentences.forEach((sentence, i) => {
      const wordCount = (this.tokenizer.tokenize(sentence) || []).length;
      if (wordCount > 25) {
        suggestions.push({
          type: "sentence-length",
          original: sentence.substring(0, 80) + "...",
          suggestion: "Break into smaller sentences",
          wordCount,
          impact: "high",
        });
      }
    });

    // Check for passive voice using compromise
    const doc = nlp(text);
    doc
      .sentences()
      .if("#Passive")
      .forEach((s) => {
        suggestions.push({
          type: "passive-voice",
          original: s.text().substring(0, 80) + "...",
          suggestion: "Consider using active voice",
          impact: "moderate",
        });
      });

    return suggestions.slice(0, 15);
  }

  /**
   * Analyze sentiment (positive/negative/neutral)
   */
  analyzeSentiment(text) {
    const Analyzer = natural.SentimentAnalyzer;
    const stemmer = natural.PorterStemmer;
    const analyzer = new Analyzer("English", stemmer, "afinn");

    const words = this.tokenizer.tokenize(text.toLowerCase()) || [];
    const score = analyzer.getSentiment(words);

    let sentiment;
    if (score > 0.1) sentiment = "positive";
    else if (score < -0.1) sentiment = "negative";
    else sentiment = "neutral";

    return {
      score: Math.round(score * 100) / 100,
      sentiment,
      isAccessible: sentiment !== "negative", // Negative tone may be less accessible
      recommendation:
        sentiment === "negative"
          ? "Consider using more positive or neutral language"
          : null,
    };
  }

  /**
   * Extract key phrases using TF-IDF
   */
  extractKeyPhrases(text) {
    const tfidf = new this.TfIdf();
    tfidf.addDocument(text);

    const terms = [];
    tfidf
      .listTerms(0)
      .slice(0, 10)
      .forEach((item) => {
        if (item.term.length > 3) {
          terms.push({
            term: item.term,
            score: Math.round(item.tfidf * 100) / 100,
          });
        }
      });

    // Also extract noun phrases using compromise
    const doc = nlp(text);
    const nounPhrases = doc.nouns().out("array").slice(0, 10);

    return {
      keywords: terms,
      nounPhrases,
    };
  }

  /**
   * Analyze text structure
   */
  analyzeStructure(text) {
    const doc = nlp(text);
    const sentences = this.sentenceTokenizer.tokenize(text) || [];

    // Sentence variety
    const sentenceLengths = sentences.map(
      (s) => (this.tokenizer.tokenize(s) || []).length
    );
    const avgLength =
      sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length;
    const variance =
      sentenceLengths.reduce(
        (sum, len) => sum + Math.pow(len - avgLength, 2),
        0
      ) / sentenceLengths.length;
    const hasVariety = Math.sqrt(variance) > 5;

    // Question sentences
    const questions = doc.sentences().if("?").length;

    // Imperative sentences (commands)
    const imperatives = doc.sentences().if("#Imperative").length;

    return {
      totalSentences: sentences.length,
      avgSentenceLength: Math.round(avgLength),
      sentenceVariety: hasVariety ? "good" : "monotonous",
      questionCount: questions,
      imperativeCount: imperatives,
      paragraphEstimate: Math.ceil(sentences.length / 5),
    };
  }

  /**
   * Analyze accessibility-specific text issues
   */
  analyzeAccessibility(text) {
    const issues = [];
    const lowerText = text.toLowerCase();

    // Check for direction-only instructions
    const directionalWords = [
      "left",
      "right",
      "above",
      "below",
      "top",
      "bottom",
    ];
    directionalWords.forEach((word) => {
      if (
        lowerText.includes(`click ${word}`) ||
        lowerText.includes(`the ${word} side`)
      ) {
        issues.push({
          type: "directional-instruction",
          found: word,
          recommendation: "Avoid relying on visual position alone",
        });
      }
    });

    // Check for color-only references
    const colorWords = [
      "red",
      "green",
      "blue",
      "yellow",
      "orange",
      "purple",
      "pink",
    ];
    colorWords.forEach((color) => {
      if (
        lowerText.includes(`the ${color}`) ||
        lowerText.includes(`${color} button`)
      ) {
        issues.push({
          type: "color-reference",
          found: color,
          recommendation: "Provide additional identifier beyond color",
        });
      }
    });

    // Check for time-pressure language
    const urgencyWords = [
      "hurry",
      "quick",
      "fast",
      "immediately",
      "now or never",
      "limited time",
    ];
    urgencyWords.forEach((word) => {
      if (lowerText.includes(word)) {
        issues.push({
          type: "time-pressure",
          found: word,
          recommendation: "Avoid time-pressure language that may stress users",
        });
      }
    });

    // Check for abbreviations without expansion
    const abbreviations = text.match(/\b[A-Z]{2,6}\b/g) || [];
    const uniqueAbbrevs = [...new Set(abbreviations)];
    if (uniqueAbbrevs.length > 3) {
      issues.push({
        type: "unexpanded-abbreviations",
        count: uniqueAbbrevs.length,
        examples: uniqueAbbrevs.slice(0, 5),
        recommendation: "Consider expanding abbreviations on first use",
      });
    }

    return {
      issues,
      issueCount: issues.length,
      isAccessible: issues.length === 0,
    };
  }

  /**
   * Get AI-powered suggestions (OpenAI/HuggingFace)
   */
  async getAISuggestions(text, options = {}) {
    if (this.openaiClient) {
      return await this.getOpenAISuggestions(text, options);
    } else if (this.hfClient) {
      return await this.getHuggingFaceSuggestions(text, options);
    }
    return null;
  }

  /**
   * Get suggestions from OpenAI
   */
  async getOpenAISuggestions(text, options = {}) {
    try {
      const prompt = `Analyze this text for accessibility and readability. Provide specific suggestions to make it clearer and more accessible:

"${text.substring(0, 2000)}"

Respond in JSON format with:
{
  "readabilityScore": 1-10,
  "suggestions": [{"issue": "...", "suggestion": "...", "priority": "high/medium/low"}],
  "simplifiedVersion": "simplified text here"
}`;

      const response = await this.openaiClient.chat.completions.create({
        model: options.model || "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 500,
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      return JSON.parse(content);
    } catch (error) {
      console.error("OpenAI suggestion error:", error);
      return null;
    }
  }

  /**
   * Get suggestions from HuggingFace
   */
  async getHuggingFaceSuggestions(text, options = {}) {
    try {
      const result = await this.hfClient.textGeneration({
        model: options.model || "google/flan-t5-base",
        inputs: `Simplify this text for better accessibility: "${text.substring(
          0,
          500
        )}"`,
        parameters: { max_new_tokens: 200 },
      });

      return {
        simplifiedVersion: result.generated_text,
        source: "huggingface",
      };
    } catch (error) {
      console.error("HuggingFace suggestion error:", error);
      return null;
    }
  }

  // ==================== Helper Methods ====================

  countSyllables(text) {
    const words = this.tokenizer.tokenize(text.toLowerCase()) || [];
    return words.reduce((sum, word) => sum + this.countWordSyllables(word), 0);
  }

  countWordSyllables(word) {
    word = word.toLowerCase().replace(/[^a-z]/g, "");
    if (word.length <= 3) return 1;

    const vowels = "aeiouy";
    let count = 0;
    let prevVowel = false;

    for (const char of word) {
      const isVowel = vowels.includes(char);
      if (isVowel && !prevVowel) count++;
      prevVowel = isVowel;
    }

    // Adjust for silent e
    if (word.endsWith("e")) count--;
    if (
      word.endsWith("le") &&
      word.length > 2 &&
      !vowels.includes(word[word.length - 3])
    )
      count++;

    return Math.max(1, count);
  }

  findContext(text, word) {
    const index = text.toLowerCase().indexOf(word.toLowerCase());
    if (index === -1) return "";
    const start = Math.max(0, index - 30);
    const end = Math.min(text.length, index + word.length + 30);
    return "..." + text.substring(start, end) + "...";
  }

  getCacheKey(text) {
    return text.substring(0, 100).replace(/\s+/g, "_");
  }

  cacheResult(key, result) {
    if (this.analysisCache.size >= this.cacheMaxSize) {
      const firstKey = this.analysisCache.keys().next().value;
      this.analysisCache.delete(firstKey);
    }
    this.analysisCache.set(key, result);
  }
}

module.exports = new NlpService();

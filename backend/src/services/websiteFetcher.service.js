const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs").promises;

class WebsiteFetcherService {
  constructor() {
    this.browser = null;
    this.screenshotsDir = path.join(__dirname, "../../screenshots");
  }

  /**
   * Initialize browser instance
   */
  async initBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: "new",
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-accelerated-2d-canvas",
          "--disable-gpu",
          "--window-size=1920,1080",
        ],
        defaultViewport: {
          width: 1920,
          height: 1080,
        },
      });
    }
    return this.browser;
  }

  /**
   * Close browser instance
   */
  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  /**
   * Fetch website content with full rendering
   */
  async fetchWebsite(url, options = {}) {
    const {
      waitForSelector = null,
      waitTimeout = 30000,
      captureScreenshot = true,
      waitForNetworkIdle = true,
      cookies = [],
      headers = {},
      authentication = null,
    } = options;

    const browser = await this.initBrowser();
    const page = await browser.newPage();

    const result = {
      url,
      html: null,
      css: [],
      javascript: [],
      images: [],
      links: [],
      meta: {},
      screenshot: null,
      performance: {},
      errors: [],
      fetchedAt: new Date(),
    };

    try {
      // Set custom headers if provided
      if (Object.keys(headers).length > 0) {
        await page.setExtraHTTPHeaders(headers);
      }

      // Set cookies if provided
      if (cookies.length > 0) {
        await page.setCookie(...cookies);
      }

      // Handle authentication if provided
      if (authentication) {
        await page.authenticate({
          username: authentication.username,
          password: authentication.password,
        });
      }

      // Set user agent
      await page.setUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      );

      // Collect errors
      page.on("pageerror", (error) => {
        result.errors.push({
          type: "javascript",
          message: error.message,
        });
      });

      page.on("console", (msg) => {
        if (msg.type() === "error") {
          result.errors.push({
            type: "console",
            message: msg.text(),
          });
        }
      });

      // Start performance measurement
      const startTime = Date.now();

      // Navigate to URL
      const response = await page.goto(url, {
        waitUntil: waitForNetworkIdle ? "networkidle2" : "domcontentloaded",
        timeout: waitTimeout,
      });

      // Wait for specific selector if provided
      if (waitForSelector) {
        await page.waitForSelector(waitForSelector, { timeout: waitTimeout });
      }

      // Wait a bit for any lazy-loaded content
      try {
        await page.evaluate(
          () => new Promise((resolve) => setTimeout(resolve, 1000))
        );
      } catch (err) {
        // Context may have been destroyed, continue anyway
        if (!err.message.includes("Execution context was destroyed")) throw err;
      }

      // Get performance metrics
      const performanceMetrics = await page.metrics();
      let performanceTiming = {};
      try {
        performanceTiming = await page.evaluate(() => {
          const timing = performance.timing;
          return {
            loadTime: timing.loadEventEnd - timing.navigationStart,
            domContentLoaded:
              timing.domContentLoadedEventEnd - timing.navigationStart,
            firstPaint:
              performance.getEntriesByType("paint")[0]?.startTime || 0,
            firstContentfulPaint:
              performance.getEntriesByType("paint")[1]?.startTime || 0,
          };
        });
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
      }

      result.performance = {
        ...performanceTiming,
        jsHeapUsedSize: performanceMetrics.JSHeapUsedSize,
        loadTime: Date.now() - startTime,
        statusCode: response.status(),
      };

      // Get full HTML content after JavaScript execution
      result.html = await page.content();

      // Extract meta information
      try {
        result.meta = await page.evaluate(() => {
          const getMeta = (name) => {
            const el = document.querySelector(
              `meta[name="${name}"], meta[property="${name}"]`
            );
            return el ? el.getAttribute("content") : null;
          };

          return {
            title: document.title,
            description: getMeta("description") || getMeta("og:description"),
            keywords: getMeta("keywords"),
            author: getMeta("author"),
            viewport: getMeta("viewport"),
            ogTitle: getMeta("og:title"),
            ogImage: getMeta("og:image"),
            ogUrl: getMeta("og:url"),
            canonical: document.querySelector('link[rel="canonical"]')?.href,
            language: document.documentElement.lang || "en",
            charset: document.characterSet,
          };
        });
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
      }

      // Extract all CSS (inline and external)
      try {
        result.css = await page.evaluate(() => {
          const styles = [];

          // External stylesheets
          document
            .querySelectorAll('link[rel="stylesheet"]')
            .forEach((link) => {
              styles.push({
                type: "external",
                href: link.href,
              });
            });

          // Inline styles
          document.querySelectorAll("style").forEach((style, index) => {
            styles.push({
              type: "inline",
              content: style.textContent.substring(0, 1000), // Limit size
              index,
            });
          });

          return styles;
        });
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
      }

      // Extract JavaScript files
      try {
        result.javascript = await page.evaluate(() => {
          const scripts = [];
          document.querySelectorAll("script").forEach((script) => {
            if (script.src) {
              scripts.push({
                type: "external",
                src: script.src,
                async: script.async,
                defer: script.defer,
              });
            } else if (script.textContent.trim()) {
              scripts.push({
                type: "inline",
                length: script.textContent.length,
              });
            }
          });

          return scripts;
        });
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
      }

      // Extract images
      try {
        result.images = await page.evaluate(() => {
          const images = [];

          document.querySelectorAll("img").forEach((img) => {
            images.push({
              src: img.src,
              alt: img.alt,
              width: img.naturalWidth || img.width,
              height: img.naturalHeight || img.height,
              hasAlt: !!img.alt,
              loading: img.loading,
            });
          });

          return images;
        });
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
      }

      // Extract links
      try {
        result.links = await page.evaluate(() => {
          const links = [];

          document.querySelectorAll("a").forEach((link) => {
            links.push({
              href: link.href,
              text: link.textContent.trim().substring(0, 100),
              target: link.target,
              rel: link.rel,
              isExternal: link.hostname !== window.location.hostname,
            });
          });

          return links;
        });
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
      }
      // Capture screenshot
      if (captureScreenshot) {
        // Ensure screenshots directory exists
        await fs.mkdir(this.screenshotsDir, { recursive: true });

        const screenshotPath = path.join(
          this.screenshotsDir,
          `screenshot_${Date.now()}.png`
        );

        await page.screenshot({
          path: screenshotPath,
          fullPage: true,
          type: "png",
        });

        result.screenshot = screenshotPath;
      }
    } catch (error) {
      result.errors.push({
        type: "fetch",
        message: error.message,
      });
      throw error;
    } finally {
      await page.close();
    }

    return result;
  }

  /**
   * Fetch website for accessibility audit
   */
  async fetchForAccessibilityAudit(url, options = {}) {
    const browser = await this.initBrowser();
    const page = await browser.newPage();

    try {
      await page.goto(url, {
        waitUntil: "networkidle2",
        timeout: options.timeout || 30000,
      });

      // Wait for content to load
      try {
        await page.evaluate(
          () => new Promise((resolve) => setTimeout(resolve, 2000))
        );
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
      }

      // Get DOM structure for accessibility analysis
      let domData = {};
      try {
        domData = await page.evaluate(() => {
          const getAccessibilityInfo = (element, depth = 0) => {
            if (depth > 10) return null;

            const info = {
              tagName: element.tagName.toLowerCase(),
              id: element.id || null,
              className: element.className || null,
              role: element.getAttribute("role"),
              ariaLabel: element.getAttribute("aria-label"),
              ariaDescribedBy: element.getAttribute("aria-describedby"),
              ariaHidden: element.getAttribute("aria-hidden"),
              tabIndex: element.tabIndex,
              textContent: element.textContent?.substring(0, 200),
              childCount: element.children.length,
            };

            // Special handling for specific elements
            if (element.tagName === "IMG") {
              info.alt = element.alt;
              info.src = element.src;
            }
            if (element.tagName === "A") {
              info.href = element.href;
            }
            if (
              element.tagName === "INPUT" ||
              element.tagName === "SELECT" ||
              element.tagName === "TEXTAREA"
            ) {
              info.name = element.name;
              info.type = element.type;
              info.required = element.required;
              info.labelledBy = element.getAttribute("aria-labelledby");

              // Check for associated label
              const label = element.labels?.[0];
              info.hasLabel = !!label;
              info.labelText = label?.textContent?.trim();
            }
            if (element.tagName === "BUTTON") {
              info.type = element.type;
              info.disabled = element.disabled;
            }

            return info;
          };

          // Get all interactive and semantic elements
          const selectors = [
            "h1",
            "h2",
            "h3",
            "h4",
            "h5",
            "h6",
            "a",
            "button",
            "input",
            "select",
            "textarea",
            "img",
            "video",
            "audio",
            "table",
            "form",
            "nav",
            "main",
            "header",
            "footer",
            "aside",
            "article",
            "section",
            "[role]",
            "[aria-label]",
            "[tabindex]",
          ];

          const elements = [];
          document.querySelectorAll(selectors.join(",")).forEach((el) => {
            elements.push(getAccessibilityInfo(el));
          });

          return {
            elements,
            documentInfo: {
              title: document.title,
              lang: document.documentElement.lang,
              dir: document.documentElement.dir || "ltr",
              hasMainLandmark: !!document.querySelector('main, [role="main"]'),
              hasNavLandmark: !!document.querySelector(
                'nav, [role="navigation"]'
              ),
              hasSkipLink: !!document.querySelector('a[href^="#"]'),
              headingStructure: Array.from(
                document.querySelectorAll("h1,h2,h3,h4,h5,h6")
              ).map((h) => ({
                level: parseInt(h.tagName[1]),
                text: h.textContent.trim().substring(0, 100),
              })),
            },
          };
        });
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
        domData = { elements: [], documentInfo: {} };
      }

      // Get computed styles for contrast checking
      let contrastData = [];
      try {
        contrastData = await page.evaluate(() => {
          const textElements = document.querySelectorAll(
            "p, span, a, h1, h2, h3, h4, h5, h6, li, td, th, label, button"
          );
          const samples = [];

          textElements.forEach((el, index) => {
            if (index > 50) return; // Limit samples

            const style = window.getComputedStyle(el);
            samples.push({
              tagName: el.tagName.toLowerCase(),
              text: el.textContent?.substring(0, 50),
              color: style.color,
              backgroundColor: style.backgroundColor,
              fontSize: style.fontSize,
              fontWeight: style.fontWeight,
            });
          });

          return samples;
        });
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
        contrastData = [];
      }

      // Capture screenshot for visual reference
      const screenshotBuffer = await page.screenshot({
        fullPage: false,
        type: "png",
        encoding: "base64",
      });

      return {
        url,
        domData,
        contrastData,
        screenshot: screenshotBuffer,
        html: await page.content(),
        fetchedAt: new Date(),
      };
    } finally {
      await page.close();
    }
  }

  /**
   * Parse uploaded HTML file content
   */
  async parseHtmlFile(htmlContent, baseUrl = "http://localhost") {
    const browser = await this.initBrowser();
    const page = await browser.newPage();

    try {
      // Set content directly
      await page.setContent(htmlContent, {
        waitUntil: "networkidle0",
      });

      // Extract similar data as fetchWebsite
      const html = await page.content();

      let meta = {};
      try {
        meta = await page.evaluate(() => ({
          title: document.title,
          description: document.querySelector('meta[name="description"]')
            ?.content,
          language: document.documentElement.lang || "en",
        }));
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
        meta = {};
      }

      let images = [];
      try {
        images = await page.evaluate(() => {
          return Array.from(document.querySelectorAll("img")).map((img) => ({
            src: img.src,
            alt: img.alt,
            hasAlt: !!img.alt,
          }));
        });
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
        images = [];
      }

      let links = [];
      try {
        links = await page.evaluate(() => {
          return Array.from(document.querySelectorAll("a")).map((link) => ({
            href: link.href,
            text: link.textContent.trim().substring(0, 100),
          }));
        });
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
        links = [];
      }

      return {
        url: baseUrl,
        html,
        meta,
        images,
        links,
        isUploadedFile: true,
        fetchedAt: new Date(),
      };
    } finally {
      await page.close();
    }
  }
}

// Singleton instance
const websiteFetcher = new WebsiteFetcherService();

// Cleanup on process exit
process.on("exit", () => {
  websiteFetcher.closeBrowser();
});

process.on("SIGINT", async () => {
  await websiteFetcher.closeBrowser();
  process.exit();
});

module.exports = websiteFetcher;

(async () => {
  try {
    const svc = require("../src/services/keyboardNavigationAnalyzer.service");
    const html =
      '<!DOCTYPE html><html><body><a href="#">Link</a><div tabindex="0">Focusable Div</div></body></html>';
    const res = await svc.analyzeHtml(html);
    console.log(
      JSON.stringify(
        {
          score: res.score,
          issues: res.issues?.length || 0,
          summary: res.summary,
        },
        null,
        2
      )
    );
    if (typeof svc.closeBrowser === "function") await svc.closeBrowser();
    process.exit(0);
  } catch (e) {
    console.error("ERR", e);
    process.exit(1);
  }
})();

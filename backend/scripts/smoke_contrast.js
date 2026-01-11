(async () => {
  try {
    const svc = require("../src/services/colorContrastAnalyzer.service");
    const html =
      '<!DOCTYPE html><html><body><div style="color:#ffffff;background:#ffffff;font-size:16px">Low contrast text</div></body></html>';
    const res = await svc.analyzeHtml(html);
    console.log(
      JSON.stringify(
        {
          issues: res.issues.length,
          warnings: res.warnings.length,
          score: res.score,
          first: res.issues[0],
        },
        null,
        2
      )
    );
    await svc.closeBrowser();
    process.exit(0);
  } catch (e) {
    console.error("ERR", e);
    process.exit(1);
  }
})();

(async () => {
  try {
    const svc = require("../src/services/axeAccessibility.service");
    const protoMethods = Object.getOwnPropertyNames(Object.getPrototypeOf(svc));
    console.log("Axe service methods:", protoMethods);
    const html =
      '<!DOCTYPE html><html><head></head><body><img src="x.png"><button></button><a href="#">Click</a></body></html>';
    let res;
    if (typeof svc.analyzeHtml === "function") {
      res = await svc.analyzeHtml(html);
    } else if (typeof svc.analyzeUrl === "function") {
      // Fallback: spin up a data URL
      const dataUrl =
        "data:text/html;base64," + Buffer.from(html, "utf8").toString("base64");
      res = await svc.analyzeUrl(dataUrl);
    } else {
      console.log("No analyzeHtml/analyzeUrl available");
      process.exit(0);
    }
    console.log(
      JSON.stringify(
        {
          violations: res.violations?.length || 0,
          passes: res.passes?.length || 0,
          sample: res.violations?.[0],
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

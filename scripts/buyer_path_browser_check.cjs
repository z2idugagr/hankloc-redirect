/* Regression QA: real browser redirect, but target is intercepted locally. */
const assert = require("node:assert/strict");
const { chromium } = require(process.env.DOT_QA_PLAYWRIGHT);
const base = "http://127.0.0.1:8147";
const paths = ["/de/steam-store-tc-pack/", "/tools/", "/blog/translation-pricing/", "/blog/youtube-english-subtitles-guide/"];
(async () => {
 const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true, args: ["--disable-dev-shm-usage"] });
 try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  let landed = [];
  await context.route("**/*", route => {
   const url = route.request().url();
   if (url.startsWith(base + "/")) return route.continue();
   if (url.startsWith("https://locrank.com/")) {
    landed.push(url);
    return route.fulfill({ status: 200, contentType: "text/html", body: "<h1>Intercepted QA target</h1>" });
   }
   return route.abort();
  });
  for (const path of paths) {
   landed = [];
   const page = await context.newPage();
   const expected = "https://locrank.com" + path + "?utm_source=synthetic-qa#target";
   await Promise.all([
    page.waitForURL(expected, { timeout: 12000 }),
    page.goto(base + path + "?utm_source=synthetic-qa#target", { waitUntil: "domcontentloaded" }).catch(e => { if (!String(e).includes("ERR_ABORTED")) throw e; })
   ]);
   assert.equal(page.url(), expected);
   assert(landed.some(url => url === expected.split("#")[0]));
   assert.equal(await page.locator("h1").textContent(), "Intercepted QA target");
   console.log("PASS", path, "destination, query string and fragment retained; no external request");
   await page.close();
  }
  await context.close();
  for (const width of [390, 1440]) {
   const productContext = await browser.newContext({ viewport: { width, height: 844 } });
   await productContext.route("**/*", route => route.request().url().startsWith(base + "/") ? route.continue() : route.abort());
   const page = await productContext.newPage();
   for (const locale of ["", "/zh-tw"]) {
    await page.goto(base + locale + "/store/global-short-video-localizer-pro/", { waitUntil: "domcontentloaded" });
    const trial = page.locator('a[href="' + locale + '/try/#subtitle-check"]').first();
    const buy = page.locator('a[href="https://zidug.gumroad.com/l/global-short-video-localizer-pro"]').first();
    for (const link of [trial, buy]) {
     await link.scrollIntoViewIfNeeded();
     const box = await link.boundingBox();
     assert(box && box.width > 0 && box.x >= -1 && box.x + box.width <= width + 1);
    }
    assert.match(await page.locator("main").innerText(), /US\$14\.99/);
    assert.match(await page.locator("main").innerText(), /ffmpeg/);
    await trial.click();
    await page.locator("#subtitle-check").waitFor({ state:"visible" });
    assert(page.url().endsWith("/try/#subtitle-check"));
    console.log("PASS", width, locale || "/en", "free checker reached; Pro purchase link preserved");
   }
   await productContext.close();
  }
 } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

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
  const productPage = await context.newPage();
  for (const prefix of ["", "/zh-tw"]) {
   for (const slug of ["global-short-video-localizer-lite","global-short-video-localizer-pro","viral-quiz-kit","product-photo-to-selling-video","taiwan-wording-checklist-free"]) {
    await productPage.goto(base + prefix + "/store/" + slug + "/");
    const events = await productPage.evaluate(slug => {
     const link = document.querySelector('a[href="https://zidug.gumroad.com/l/' + slug + '"]');
     link.addEventListener("click", e => e.preventDefault());
     link.click();
     return window.dataLayer.filter(e => e[0] === "event").map(e => [e[1],e[2].product_slug]);
    }, slug);
    assert.deepEqual(events, [[/lite$|free$/.test(slug) ? "free_product_click" : "paid_product_click", slug]]);
    console.log("PASS product intent", prefix, slug);
   }
  }
  await context.close();
 } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

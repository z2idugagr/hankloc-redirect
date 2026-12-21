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
  for (const width of [390, 1440]) {
   const buyer = await browser.newContext({ viewport: { width, height: 900 } });
   await buyer.route("**/*", route => {
    const url=route.request().url();
    if(url.startsWith(base+"/"))return route.continue();
    if(url==="https://zidug.gumroad.com/l/global-short-video-localizer-pro")return route.fulfill({status:200,contentType:"text/html",body:"<h1>Intercepted Pro checkout destination</h1>"});
    return route.abort();
   });
   const page=await buyer.newPage();
   const inside=async locator=>{await locator.scrollIntoViewIfNeeded();const box=await locator.boundingBox();assert(box&&box.width>0&&box.x>=-1&&box.x+box.width<=width+1,"control fits viewport");};
   await page.goto(base+"/try/",{waitUntil:"domcontentloaded"});
   await page.getByRole("button",{name:"Run QA",exact:true}).click();
   assert.match(await page.locator("#srtout").innerText(),/4 issues/);
   const preview=page.getByRole("link",{name:"Preview Pro · US$14.99",exact:true});
   await inside(preview);await preview.click();
   await page.waitForURL(base+"/store/global-short-video-localizer-pro/#pro-workflow-demo-title");
   assert.equal(await page.locator("video[controls]").count(),1);
   assert.equal(await page.locator("video[autoplay]").count(),0);
   const purchase=page.getByRole("link",{name:"Get Pro on Gumroad · US$14.99",exact:true});
   await inside(purchase);assert.equal(await purchase.getAttribute("href"),"https://zidug.gumroad.com/l/global-short-video-localizer-pro");
   await purchase.click();await page.waitForURL("https://zidug.gumroad.com/l/global-short-video-localizer-pro");
   assert.equal(await page.locator("h1").innerText(),"Intercepted Pro checkout destination");
   console.log("PASS",width,"free timing QA → Pro preview → correct checkout destination (intercepted; no external request)");
   for (const prefix of ["","/zh-tw"]) {
     await page.goto(base+prefix+"/");
     const free=page.locator('.hero a[href$="/try/#subtitle-check"]').first();
     await inside(free);
     const funnel=await page.evaluate(()=>{
       const candidates=[
        document.querySelector('.hero a[href$="/try/#subtitle-check"]'),
        document.querySelector('.hl-focus a[href$="/store/global-short-video-localizer-pro/"]'),
        document.querySelector('.hl-focus a[href="https://zidug.gumroad.com/l/global-short-video-localizer-pro"]')
       ];
       for(const link of candidates){link.addEventListener("click",e=>e.preventDefault(),{once:true});link.click();}
       return window.dataLayer.filter(e=>e[0]==="event").map(e=>[e[1],e[2]]);
     });
     assert.deepEqual(funnel.map(e=>e[0]),["subtitle_tool_open_click","pro_detail_click","paid_product_click"]);
     assert(funnel.every(e=>Object.keys(e[1]).every(k=>["storefront_language","product_slug"].includes(k))));
     await free.click();
     await page.waitForURL(base+prefix+"/try/#subtitle-check");
     await page.locator('#srt').fill("1\n00:00:00,000 --> 00:00:03,000\nHello there.");
     await page.locator('button[onclick="srtQA()"]').click();
     assert.match(await page.locator('#srtout').innerText(),/0 (?:issues|個問題|項問題|個錯誤|項錯誤|問題|項)/);
     const next=page.locator('.hl-next a.btn').first();
     await inside(next);
     const href=await next.getAttribute("href");
     await next.click();
     await page.waitForURL(base+href);
     const buy=page.locator('a[href="https://zidug.gumroad.com/l/global-short-video-localizer-pro"]').first();
     await inside(buy);
     await buy.click();
     await page.waitForURL("https://zidug.gumroad.com/l/global-short-video-localizer-pro");
     assert.equal(await page.locator("h1").innerText(),"Intercepted Pro checkout destination");
     console.log("PASS",width,prefix||"/","homepage → free QA → Pro → checkout, click intent has no personal data");
   }
   await buyer.close();
  }

 } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

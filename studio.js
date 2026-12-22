// Leave all links available if scripts are disabled.
(() => {
const bar = document.querySelector("header .nav");
const links = bar?.querySelector(".links");
if (links && !bar.querySelector(".hl-menu")) {
  const menu = document.createElement("button");
  menu.type = "button";
  menu.className = "hl-menu";
  menu.setAttribute("aria-label", document.documentElement.lang.startsWith("zh") ? "選單" : "Menu");
  menu.setAttribute("aria-expanded", "false");
  links.id ||= "hl-main-links";
  menu.setAttribute("aria-controls", links.id);
  menu.innerHTML = '<svg width="20" height="16" viewBox="0 0 20 16" aria-hidden="true"><path stroke="currentColor" stroke-width="2" d="M0 2h20M0 8h20M0 14h20"/></svg>';
  links.before(menu);
  const close = () => menu.setAttribute("aria-expanded", "false");
  menu.onclick = () => menu.getAttribute("aria-expanded") === "true" ? close() : menu.setAttribute("aria-expanded", "true");
  links.addEventListener("click", e => { if (e.target.closest("a")) close(); });
  bar.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {close(); menu.focus();}
  });
}
})();

/* Funnel interest only; never submit subtitle text, filenames, email, or purchase events. */
(() => {
  document.addEventListener("click", event => {
    const link=event.target.closest?.("a[href]");
    if(!link || typeof window.gtag!=="function") return;
    const language=document.documentElement.lang;
    const url=new URL(link.href);
    if(link.closest(".hero") && url.origin===location.origin && /\/try\/$/.test(url.pathname) && url.hash==="#subtitle-check"){
      window.gtag("event","subtitle_tool_open_click",{storefront_language:language});
    } else if(link.closest(".hero,.hl-focus,.hl-next") && url.origin===location.origin && /\/store\/global-short-video-localizer-pro\/$/.test(url.pathname)){
      window.gtag("event","pro_detail_click",{product_slug:"global-short-video-localizer-pro",storefront_language:language});
    } else if(link.closest(".hl-focus") && url.origin==="https://zidug.gumroad.com" && url.pathname==="/l/global-short-video-localizer-pro"){
      window.gtag("event","paid_product_click",{product_slug:"global-short-video-localizer-pro",storefront_language:language});
    } else if(link.closest("#services,#inquiry,header") && url.origin==="https://locrank.com" && url.pathname==="/b2b/"){
      window.gtag("event","enterprise_quote_click",{storefront_language:language});
    }
  });
})();

;(()=>{if(window.top!==window.self||document.querySelector('script[src="/conversion.js"]'))return;
 const s=document.createElement('script');s.src='/conversion.js';document.head.append(s);})();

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

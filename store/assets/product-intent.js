// Record product interest only. Checkout stays with the seller.
for (const link of document.querySelectorAll('a[href^="https://zidug.gumroad.com/l/"]')) {
  link.addEventListener("click", () => {
    if (typeof window.gtag !== "function") return;
    const product = new URL(link.href).pathname.split("/")[2];
    const free = ["global-short-video-localizer-lite", "taiwan-wording-checklist-free"].includes(product);
    window.gtag("event", free ? "free_product_click" : "paid_product_click", {
      product_slug: product,
      storefront_language: document.documentElement.lang
    });
  });
}

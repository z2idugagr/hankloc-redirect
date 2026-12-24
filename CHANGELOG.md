# Changes
## 2026-12-21 · Buyer navigation
- Replaced the old founder profile on missing URLs with a bilingual noindex page linking to both subtitle tools, store and order support.
## 2026-12-21 Taiwan time
- Integrated the free-tool focus from PR 1 with current bilingual homepage, delivery and inquiry paths.
- Unified the subtitle parser for English and Traditional Chinese. Preserved numeric text and short WebVTT cues. Blocked partial SRT downloads, aligned batch reporting and added test fixtures.
- Three local mobile runs with external HTTPS blocked. Tool performance median 99 to 97, LCP 1.536s to 1.533s. No field INP.
- Added site tests and handoff documentation. Check Actions for actual workflow status.

## Domain monitoring
- Check the HTTPS www destination and include new commercial pages in metadata and availability checks.

## Commercial review
- Distinguish free_product_click and paid_product_click on ten bilingual product pages with existing analytics. Neither event confirms a sale. Align brand descriptions.

## Visual design · 2026-12-21
- Updated responsive navigation, illustrated landing pages, typography and shared content styling. No pricing or payment changes.

## Engineering queue
- Added an owner issue template, guarded receipt workflow and checkpoint protocol. Existing Site quality remains the release check.

- 2026-12-21 UTC — Added a direct bilingual localization inquiry form alongside email drafts. quote_form_click measures intent only.

- 2026-12-21 — Added bilingual partner intake and manual referral handoff. No automatic payouts.

- 2026-12-21 — Add online intake via existing hosted form, email backup and bilingual sales resources.

- 2026-12-21 UTC — Preview conservative overlap trims and export a copy in both try pages. Local processing only. See docs/SUBTITLE_PRODUCT.md.

- 2026-12-21 — Bilingual opt-in checklist, affiliate application, pricing routes and failure handling.

- Expose language and affiliate links beside the mobile offer. Run a real local SRT repair on both Pro pages and explain Gumroad delivery.

- Clarify service and product scope, add affiliate review and resource links, and supply WebPage markup where absent.

- Link directly to Gumroad affiliate requests. Keep project referrals separate.
2026-12-25 · Require explicit QA signup acknowledgement. Keep download available on failure and exclude flagged duplicates from acceptance events.
Verified Worker response contract locally. Only 201 registered with duplicate=false records an acceptance. Returning subscribers can download without another conversion.

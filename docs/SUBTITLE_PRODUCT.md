# Subtitle product validation
2026-12-21 UTC. Only the subtitle stream is active. Planning scores are hypotheses, not observed sales. Demand, time to first receipt, reuse, margin and reach are rated out of five. Weights 30/25/20/15/10.

| Direction | Demand | Speed | Reuse | Margin | Reach | Weighted /100 |
|---|---|---|---|---|---|---|
| Subtitle tools |4|5|5|5|5|94|
| Localization QA |4|3|4|4|4|75|
| White label |4|4|4|2|3|72|
| Localization API |3|2|4|4|5|66|
| Video generator |3|2|2|2|4|50|

Reuse /try/ and /zh-tw/try/ for local timing QA. Keep LocRank /subtitle-tools/ for timeline shift and format conversion and /srt-checker/ for Taiwan terminology. Existing /embed/, /partners/ and /store/global-short-video-localizer-pro/ are the distribution paths. Do not duplicate parsers or build subscriptions until repeat purchases or qualified team leads demonstrate demand.

Free overlap preview trims the preceding cue at the next start. Small gaps may still trigger warnings. Review CPS after each edit. Never auto-upload subtitles. A file selection replaces the text area, edits invalidate previews. Keep the hosted offer separate from any unapproved offline package. Do not change seller assets or pricing until the original downloadable bundle, license and replacement policy are verified.

Measure 14 complete days after launch in one reporting timezone. Track unique real visitors and started/completed sessions separately. subtitle_qa_start records an attempted check, srt_qa_advanced records parsed results, including warnings. Filter examples and internal tests before claiming real demand. subtitle_repair_preview and subtitle_repair_export_click indicate interest only. paid_product_click is not a checkout. Reconcile distinct paid customers, refunds, costs and fulfilled downloads against seller records. No conversion rate without linked source and denominator.

At day 14 review channels first if reach is inadequate. With traffic and no starts, improve entry. With starts but few results, inspect parse failures. With usage but no inquiries or product views, review value. With intent but no receipts, verify payment availability and price. With payments but no return, inspect fulfillment and quality. Treat repeat use separately from repurchase of a perpetual download. No automatic discounts.

Regression: python3 scripts/site_check.py and scripts/buyer_path_browser_check.cjs via existing Actions. Revert this PR and verify both try pages, downloads and original checkout if regression occurs.

# Brief: Bid Desk interactive preview enhancements and Proof fixes

**Project / lead:** NetArmored Bid Desk interactive preview (biddesk preview) / NetArmored Lead
**Date:** 2026-12-24
**Title (one line):** Finish the Bid Desk static preview enhancements and fix Proof's Client-mode, bug and polish findings on the preview only.

**1. Problem**: The Bid Desk interactive preview (Cloudflare Pages project `biddesk-preview-v2wis5`, branch `preview-enhancements`, deployment fde49321) added a feature layer: Staff/Client view switch, package import/export, CSV exports, trade templates, saved plans and photos (IndexedDB) and Reset preview. Proof reviewed it on 2026-12-24 at about 5:44 PM PT and returned **PASS WITH FIXES**. Client mode hides internal data with CSS only, and some internal verdicts and costs still show. It also still offers the internal export buttons. Two smaller bugs: Client mode hides the Bid log "Win rate" tile, and the New bid page shows files saved for bid 1. There was also no written brief for these enhancements, and the code was not in GitHub.

**2. Users**: The owner, reviewing the demo on his phone. NetArmored staff demoing Bid Desk to demolition and trade contractors. A prospect may be shown Client mode on screen during a demo. It is sample data only.

**3. Scope**:
- Original feature layer (already on preview fde49321): Staff/Client switch, client banner, Import package, Export Estimate CSV, Export Package JSON, Export Log CSV, Templates view with saved custom templates, saved plans and photos per bid in IndexedDB, Reset preview, phone header fit.
- Proof fixes:
  - BUG-1: In Client mode on Inbox, hide the Chase / Maybe / Pass filter pills and their counts. Reset an active verdict filter to All when switching into Client mode. Make the card verdict borders neutral. Soften the banner so it says this is a demo view, not access control.
  - BUG-2: In Client mode on Estimate, hide crew hours and all "Debris by material" disposal dollars (per-row column, total and credit). Hide Export Estimate CSV and Export Package JSON (Estimate and Proposal), and make the export functions refuse in Client mode with a friendly toast.
  - BUG-3: Keep the Bid log "Win rate 47%" tile visible in Client mode.
  - BUG-4: The New bid page (#newbid) starts clean, with no bid 1 files and no upload bound to bid 1.
- Polish:
  - NOTE-5: CSV formula guard also catches leading whitespace, newline, tab, NBSP and BOM. Plain negative numbers stay readable.
  - NOTE-6: Friendly message and no uncaught errors when IndexedDB or localStorage is blocked.
  - NOTE-7: No duplicate template names. Delete one custom template. Import requires `type: "biddesk-package"`. No duplicate package imports. Say that packages carry invite details and file names only.
  - NOTE-8: Reload keeps the open bid and its files.
  - NOTE-9: Check file contents (magic bytes) on saved uploads.
- Write this brief. Prepare the clean files for a commit to GitHub `NetArmored/site-preview` on a dedicated non-main branch (done separately, not from the local build folder).

**4. Non-goals**:
- No promotion to production biddesk.netarmored.com.
- No tier switcher or plan view (sorter_only, starter, growth, enterprise). That is separate queued work.
- No server-side auth, storage or real access control. This is a static, browser-only demo.
- No changes to the separate local Python/SQLite Bid Desk app (`BUILD_STATE.md`).
- No real client data.

**5. Acceptance criteria (how we will know it is done)**:
- [ ] BUG-1: In Client mode, the Chase / Maybe / Pass pills and counts are not visible on Inbox. Switching to Client while Pass (or Chase/Maybe) is active resets the filter to All. Inbox card left borders are neutral in Client mode. The banner reads as a client demo view and says it is not access control.
- [ ] BUG-2: In Client mode on Estimate, crew hours and every Debris by material disposal dollar amount (rows, $2,887 total, -$648 credit) are hidden at 390x844, 360x800 and 1280x800. Export Estimate CSV and Export Package JSON buttons are hidden in Client mode. Calling the export functions in Client mode downloads nothing and shows "Switch to Staff view to export internal data." Proposal in Client mode shows no cost, margin or internal export.
- [ ] BUG-3: Bid log shows "Win rate 47%" in Client mode. The Estimate gross margin KPI stays hidden in Client mode.
- [ ] BUG-4: #newbid shows "Save or open a bid first to attach plans and photos." and never lists bid 1's saved files. Upload is not offered there: neither the saved-files upload nor the page's original "Choose files" drop zone is shown (NOTE-R5).
- [ ] NOTE-5: `csvCell` guards ` =1+1`, `\n=1+1`, `\u00a0=1+1`, `\ufeff=1+1`, tab and CR prefixes. Normal `-648` and `$1,000` are unchanged.
- [ ] NOTE-6: With IndexedDB blocked, there are zero uncaught page errors and the toast says "Browser storage is blocked — saved files aren't available in this session." With localStorage blocked, there are zero errors.
- [ ] NOTE-7: Saving a duplicate template name (any case, surrounding spaces, repeated spaces inside the name) is refused with "A template with that name already exists." Each custom template has a Delete button of at least 44px. Built-in templates have no Delete button and come back with Reset preview. JSON without `type: "biddesk-package"` is rejected. Importing the same package twice is refused with "That package is already in your inbox." A valid exported package imports the first time. A package exported from a template-created draft is refused on the first import, because that draft is already in the inbox (NOTE-R4). Export and import say that packages include invite details and file names only, not plan files.
- [ ] NOTE-8: Open bid 2, reload #takeoff, #estimate, #proposal or #upload: bid 2 stays open and bid 2's files show. Reset preview clears the stored bid.
- [ ] NOTE-9: `fake.png` containing HTML is rejected with a clear error. Real PNG, JPEG and PDF files are accepted and download byte-identical. The 20 MB cap and safe filename rendering stay.
- [ ] NOTE-R1: `csvCell` leaves `-648`, `-$648`, `-$648 credit`, `$1,000` and `-12.5%` unchanged, and prefixes `'` on formulas hidden behind zero-width or other invisible characters.
- [ ] NOTE-R3: With localStorage blocked, saving or deleting a template, importing, or using a template does not show a success message; it says browser storage is blocked or full. No uncaught errors.
- [ ] NOTE-R6: Plans & photos shows the open bid's own name (for example bid 2), not always "Casino Room Gut".
- [ ] NOTE-R7: An ASCII `.dxf` containing HTML or script markup is rejected. A valid ASCII DXF and a binary DXF ("AutoCAD Binary DXF" header) are accepted and download byte-identical.
- [ ] NOTE-R8: The brief's rollback line has valid markdown.
- [ ] Works at phone size (390x844) and 360x800, and at desktop 1280x800: no horizontal overflow on any view in Staff or Client mode, and visible controls are at least 44px on phones. Loading, empty and error states are handled.
- [ ] Tested on a weak network (Slow 3G) and with no data after load (offline view switch and template save).
- [ ] Zero console errors, page errors or HTTP responses of 400 or above in the test runs.
- [ ] No client identifiers or secrets in the deployed files or this brief. Demo placeholders stay fictional.
- [ ] `X-Robots-Tag: noindex, nofollow` is still served on the preview.
- [ ] Production biddesk.netarmored.com still matches `site.bak-20261224` byte for byte.

**6. Risks / needs**:
- Client mode is CSS hiding in the browser. The hidden data is still in the page. It is fine for a demo on screen, but it is **not access control**. Real client sharing belongs in the server-backed Bid Desk app, where client views are filtered on the server.
- `NetArmored/site-preview` is a **public** GitHub repo. These files go on a dedicated non-main branch, with zero client data and zero secrets. Do not include stale drafts, backups or `.wr-*` caches.
- Rollback: production stays on deployment 93c01a8c (matches the internal backup `site.bak-20261224/`). The previous previews are e3fde859, saved as the internal backup `site.bak-20261224-e3fde859/`, and fde49321, saved as the internal backup `site.bak-20261224-fde49321/`. Either can be re-deployed to the `preview-enhancements` branch if needed.
- Ledger: N/A / low risk. The demo stores data only in the browser, holds no keys and connects no service. Confirm before any production promotion if the process requires it.
- Live-site impact: none. Only the preview branch is deployed.

**7. Docs checked first**: `Project_Docs_Index.md`, `docs_search.py "biddesk"` (finds only `BUILD_STATE.md`, the separate Python app), `BUILD_STATE.md`, and Proof's report `QA_Report_BidDesk_Preview_fde49321_2026-12-24.md`. No web search was needed.

**Approvals**
- Brief approved by the owner: 2026-12-24, 6:04 PM PT, on a voice call: "Yes, let's do it" (approval to apply Proof's fixes to the preview).
- Design approved by the owner (UI work): 2026-12-24, 6:04 PM PT, same go-ahead. The changes are small fixes to the existing preview design.
- Live production promotion: still pending the owner's separate explicit go, after Proof re-tests the preview.
- Follow-up fixes (NOTE-R1 to NOTE-R8) approved by the owner: 2026-12-24, "i say we fix now" (preview branch only).
- Ledger sign-off (if code ships, access opens, keys are stored or a service connects): N/A / low risk for this local-only static demo. Revisit before production promotion.

# PrintxPDF build plan
- [x] 1. Foundation: vite config (base), index.html fonts, tokens/base CSS, UI primitives, Header/Footer/Layout, routes
- [x] 2. Web-clip: fetchArticle proxy race, readability pipeline, samples, input page
- [x] 3. Editor: toolbar, delete/highlight/edit/break/note modes, undo/redo, style menu, print CSS, PDF/PNG/email export
- [x] 4. PDF engines (pdf-lib, pdf.js, tesseract, qrcode, mammoth, xlsx) + tool registry
- [x] 5. Tool shell page + special tools (sign, reader, qr, ocr, organize)
- [x] 6. Marketing pages: home, tools index, extensions, wordpress, website button, api/pricing, blog, about
- [x] 7. Account: sign in/up (localStorage), overview, api key, signatures, saved docs, settings
- [x] 8. Deploy configs (vercel, cloudflare, gh pages), README, build verification, browser QA
- [x] 9. Audit (8 review angles) → fixes → tests → redeploy

## Review
- Live: https://printxpdf.com (Vercel project linked to github.com/shamimnasir/PrintxPDF, auto-deploys main)
- 18 unit tests (fetch race, readability, undo stack, pdf-lib engines); tsc + oxlint clean of errors
- Palette changed mid-build per feedback: lemon → cobalt on white
- Known limits: PPTX/EPUB/MOBI tools are demo UI (need a server); public fetch proxies are rate-limited (worker/ has a self-host fix)

# Phase 2 (2026-09-10): domain, founder, presets, server converters, Stripe
- [x] A. printxpdf.com → Vercel: domains add, Cloudflare DNS (A/CNAME, DNS-only), vercel.json redirects, env vars, URL defaults, verify
- [x] B. Author/founder: config.author, Person schema, /author page, bylines (post/cluster/blog/about/footer), llms.txt, prerender, test
- [x] C. Design presets: token refactor, [data-design] blocks/paper/studio, presets.ts, admin Design card, boot + fonts, prerender shell, screenshots
- [ ] D. Worker+container: worker/ scaffold, token/stripe/billing/quota/convert/container/fetch, Dockerfile+server.py, Colima build, smoke test, KV, deploy, secrets, curl verify
- [ ] E. Billing client + server tools: api.ts, store, Pricing, Account, Header, toolsMeta 'server', GenericTool dispatch, ToolPage, tests; Stripe test products + portal
- [x] F. Copy/legal cutover: demo strings, Api.tsx docs, Legal billing/privacy, WordPress/Extensions, README/.env.example, prerender/gen-seo bodies
- [ ] G. Audit: tsc, oxlint, vitest, build, crawler view, browser QA; todo review + lessons; commit/push/deploy

## Runtime facts (2026-09-10)
- Stripe test (sandbox) products: Pro = prod_VEKYalQF55jvfx / PRICE_PRO=price_1UDrt4CCxH1bzQKtZOK1oBFu ($5/mo). API = prod_VEKaLe2wqVwKem / PRICE_API=price_1UDrvfCCxH1bzQKtspPBVy0f ($29/mo)
- Cloudflare DNS: A @ 76.76.21.21, CNAME www cname.vercel-dns.com (both DNS only). Vercel: printxpdf.com verified; www cert pending at time of writing.
- Vercel env (production): VITE_SITE_URL, VITE_API_BASE=https://api.printxpdf.com, VITE_FETCH_PROXY=https://api.printxpdf.com/fetch
- Stripe TEST customer portal: default config saved (cancel at period end, switch between Pro/API, return URL https://printxpdf.com/account); no-code login link https://billing.stripe.com/p/login/test_7sY6oG0XFczs4LedpidnW00 (replace with the live link at go-live; stored in public/site-config.json billing.portalLoginUrl)
- Worker live: printxpdf-api version 78fbceeb (custom domain api.printxpdf.com), container printxpdf-converter a03ecc13 standard-1 max 2, KV e029ac90bf574cdb9076d568b098b513, ENTITLEMENT_SECRET set. Billing returns 503 billing_not_configured until the user runs: cd worker && npx wrangler secret put STRIPE_SECRET_KEY
- Local DNS on this Mac lags new Cloudflare/Vercel records by ~30 min; verify with curl --resolve <host>:443:<ip>.

# Phase 3 (2026-09-10): competitor gap closure, copy originality, store readiness
- [x] Tools vs iLovePDF: edit, crop, forms, redact, compare, scan, pdf→markdown built + browser-verified · [x] protect, unlock, pdf/a live (qpdf, LibreOffice)
- [x] Tools vs CloudConvert wave 2: image converter (HEIC→JPG), compress image, create/extract ZIP wired + browser-verified · [x] ebook-converter live (Calibre)
- [x] JPG screenshot output on /print
- [x] Copy rewrite: tagline, meta, hero, how-it-works, products, print page, About, README; fabricated marquee customers removed
- [x] /extension-privacy page + route + sitemap + prerender (Web Store requirement)
- [x] Chrome Web Store readiness audit (clipboardWrite added, shortcut Alt+Shift+P, single-purpose, CSP declared, STORE_LISTING.md; human: $5 dev account, screenshots) · [x] WordPress.org readiness audit (external-service disclosure, block removed, Tested up to 7.1, full GPL text; human: real Contributors username, artwork, screenshots, PCP run)
- [x] files components wired into ToolPage; counts self-updating; Api.tsx endpoint table · [x] verified, built (148 pages, 44 tools), deployed

## 2026-09-10 (phase 4): static rendering, audit, submissions
- [x] Tool pages: What/Why/How/FAQ copy for all 44 tools (4 writers), FAQPage + HowTo schema, llms.txt answers
- [x] Name-only byline; light mode default; author photo
- [x] Hero flash on reload: real static render of every page + hydration (entry-server.tsx, ClientOnly islands, inline config, modulepreload per route, /account and /signin as files, shell = header+loading, Vercel rewrite → /app)
- [x] WordPress.org submission: uploaded, automated scan pass, slug changed to `printxpdf`, awaiting review (email to nus9040@gmail.com)
- [ ] Chrome Web Store (user): console cannot be automated; user uploads `public/downloads/printxpdf-chrome-extension.zip` with `extension/STORE_LISTING.md` and `extension/store-assets/*.png`
- [x] Full tool audit with Playwright (`scripts/audit-tools.mjs`): 44/44 pass (server kinds against the live API), screenshots in `public/screens/tools`, shown in tool How sections, guide steps and HowTo schema
- [x] Menus split into PDF Tools / Convert / Images & Files; hover bridge; byline aligned; upload box restyled; stale-chunk reload + error boundary (blank page after deploy); tool page sidebar
- [x] Plain-language copy pass (tool pages, tool descriptions, option labels, notices, site pages), no engine names in user-facing text
- [x] Deployed 2026-09-10, all 44 live tool pages verified (sections, sidebar, screenshot, no hydration errors)

## Review (2026-09-10)
- Hero flash root cause was the text-only prerender being wiped by createRoot; fixed structurally (static render + hydrate), not by a fallback tweak.
- Audit harness is the regression net now: `npx serve dist -l 4175` then `node scripts/audit-tools.mjs`; run it before any deploy that touches tools.
- Historical snapshot: Chrome Web Store upload (user), WordPress review pending, Stripe go-live, mobi-to-pdf has no fixture (UI-only in the audit).

## 2026-09-10 (phase 5): second audit, outputs checked
- [x] `scripts/audit-checks.mjs`: every tool's output opened and compared with its promise (page counts, order, rotation, text, metadata, form values, encryption, sizes); 44/44 pass
- [x] All 8 server kinds run against the deployed container image locally (pptx/pdf/epub/mobi/azw3/protect/unlock/pdfa, wrong password and already-encrypted paths)
- [x] `scripts/audit-features.mjs`: cleaner (proxy fetch, tiny page, delete, PDF, PNG, sample, save), account, Stripe hand-off, extension, WordPress, button generator, guides, theme, menus, admin, 404; 21/21 pass live
- [x] Fixed: Compress Medium/Strong never returns a bigger file; short pages no longer rejected by the cleaner; exported PDFs and images keep pictures from other sites (API image relay + html2canvas proxy)

## 2026-09-10 (phase 6): full-suite audit
- [x] typecheck, 115 unit tests, 26 worker tests, 36 container tests, oxlint, php lint: all green
- [x] `scripts/audit-site.mjs` added (static integrity over all 151 pages): clean after fixes
- [x] 44/44 tools with output checks; 21/21 live features
- [x] Fixed: /print, /signin, /signup served as an empty Loading shell (ClientOnly regression); 5 stale extension passages incl. 2 dead internal links; 6 meta descriptions out of range
- [x] Deployed and verified live
- Historical snapshot: WordPress plugin awaiting review (slug `printxpdf`); Chrome extension still needs the user (Web Store console cannot be automated)

## 2026-09-10 (phase 7): pricing, lifetime plan, positioning — PLAN, NOT YET APPROVED

### Competitive facts (researched 2026-09-10, sources in the session)
| | Cheapest paid | Free tier | Files | Lifetime? |
| --- | --- | --- | --- | --- |
| iLovePDF | $7/mo, or $48/yr = $4.00/mo | 15 MB to 400 MB per tool, 1 to 25 tasks a day | uploaded, deleted within 2 hours | no |
| Smallpdf | **$12/mo, or $108/yr = $9.00/mo** (a live A/B test shows some US/UK/CA visitors up to 25% more) | **2 conversions a day**, first-party confirmed; batch, OCR-to-Office, Edit Text and Strong Compression blocked | uploaded; 1 hour **only if signed in**, anonymous files kept a "reasonable period" that **extends every time you reopen**; processed docs reachable by shareable URL by default | no |
| PrintFriendly | no consumer plan at all: free + ads. Print Button Pro ~$79/yr per domain buys ad-free + white-label. API $10 to $80 | everything, ad supported | uploaded, 48 hours, URLs screened by third-party AI, usage shared with ad partner Freestar | no |
| PrintxPDF | proposed $3.99/mo | unlimited browser tools, no account, no watermark, no file cap | **33 of 44 tools never upload** | proposed $119 |

Their users' loudest complaints: ads injected into PrintFriendly PDFs (dominant 1-star theme, 53 one-star reviews on a 20k-install plugin); PrintFriendly's 2026 extension permission grab; iLovePDF surprise charges and refusals to refund; Smallpdf trial auto-renewal charges and undisclosed free limits.

### 0. BLOCKER, fix before any privacy claim ships
- [ ] `src/lib/fetchArticle.ts` queries **all four proxies at once**, so every URL a user cleans is also sent to allorigins.win, codetabs.com and Jina AI, every time, even though our own proxy answers first. Measured: ours 0.87s; allorigins and codetabs both failed at ~19.7s; jina 3.5s.
- [ ] `/privacy` says the address goes to "our fetch proxy (or a public reader proxy)". It is "and", always. Materially misleading and it is the policy linked from a Chrome Web Store item now in review.
- [ ] Fix: try our proxy alone first (6s budget), fall back to the public chain only if it fails. Keeps the reliability the chain was built for, stops the routine broadcast.
- [ ] Then correct the privacy copy to describe what actually happens, including the 5-minute Cloudflare edge cache.

### 1. Pricing
- [ ] Stripe test mode: create new prices, Pro $3.99/mo, API $19.99/mo (Stripe prices are immutable, so these are new objects), swap `PRICE_PRO` / `PRICE_API`, redeploy the worker
- [ ] $3.99 billed monthly undercuts iLovePDF's best annual rate ($4.00/mo) while staying month to month. Say that, do not just say "cheap"
- [ ] Update Pricing page, Account page, the home and API copy, and the two prerendered descriptions

### 2. Lifetime, $119, category first (nobody in the field offers one)
- [ ] New one-time price in Stripe; checkout switches to `mode: 'payment'` for this plan only
- [ ] `worker/src/token.ts`: `Plan` gains `'lifetime'`; claims carry the checkout session id
- [ ] `worker/src/billing.ts`: `session()` currently rejects everything that is not a subscription; `me()` decides the plan by listing subscriptions, and a lifetime buyer has none, so they would read as free on every request. Verify instead by re-fetching the stored session and checking `payment_status === 'paid'`, cached the same hour a subscription is. Stripe stays the source of truth, no new storage
- [ ] `worker/src/quota.ts`: allowance for lifetime (decision below)
- [ ] Client `Plan` type, pricing card, account display
- [ ] Terms: what "lifetime" means, and a 30-day refund window for a one-time charge (the current 14 days was written for a cancellable subscription)

### 3. Positioning (revised after the fuller competitor report)

**The real opening is billing conduct, not price or features.** Segmented review analysis: Smallpdf
billing mentions are **96% negative (86 mentions)**, iLovePDF billing **100% negative (62)**. Their
4.9 and 4.7 headline scores are carried by one-off "it merged my PDF" reviews, not by paying
customers. Verified patterns, both vendors: a $0.78 trial converting to $59.04/month; a 7-day trial
firing a $108 to $144 annual charge with no reminder; a EUR 34 "early termination fee" kept on a
same-day cancellation with zero usage; refunds refused by boilerplate; charging continuing months
after cancellation; a missing cancel button; complaints escalated to Swiss SECO and Quebec OPC.
iLovePDF advertises a 14-day refund window that reviewers say is not honoured.

PrintxPDF already does the opposite, and most of it is already built:
- [ ] No card and no account for the free tier, ever (already true)
- [ ] No trial that silently converts (we have no trial at all)
- [ ] One-click cancel in the Stripe customer portal (already built, already linked from Account)
- [ ] Honour the 14-day refund literally, and 30 days on the one-time lifetime charge
- [ ] Say the renewal date and the exact amount on the account page before it charges
- [ ] Make this a named promise on /pricing, since it is the loudest verified pain in the category

Then the two supporting pillars:
- [ ] Files stay on the device: 33 of 44 tools never upload. **Accuracy note:** iLovePDF's paid
      desktop app does process locally, so the honest claim is "in your browser, free, nothing to
      install", not "only we do local"
- [ ] Aim a migration page at PrintFriendly's angry users: our WordPress plugin is free, ad-free and
      unbranded, which is what they charge ~$79/yr for; our extension asks for activeTab only
- [ ] Never name a competitor in site copy (standing rule)

**Verified free-tier caps worth beating in copy:** iLovePDF free is 15 MB and **one file per task**
for Office conversions, OCR, PDF/A and Repair; Edit, Redact, Compare, Forms and Crop are one file
per task on *every* tier including paid. Smallpdf free is **2 conversions a day**. Our browser tools
have no file cap and no task cap because they cost us nothing to run.

**Price ladder, all verified:** Smallpdf $9.00/mo on annual, iLovePDF $4.00/mo on annual, PrintxPDF
proposed **$3.99/mo billed monthly**. We would be the cheapest in the category while being the only
one you can leave at the end of any month. Nobody in the category sells a lifetime.

### Decisions needed before implementing
1. Lifetime allowance: 300/mo like Pro means ~36,000 server conversions over ten years for $119. Cap it lower, or bound the number sold?
2. Ship the proxy fix first, on its own, before the pricing work?

# Phase 5 (2026-09-11): browser audit pass
- [x] Static audit clean (152 pages, 149 sitemap URLs, 83 assets, 0 issues)
- [x] New `scripts/audit-layout.mjs` + `npm run audit:layout`: every route at 1280px and 390px in a
      real browser, checking horizontal overflow (naming the widest offender), broken images,
      invisible text, em dashes, JS errors and failed requests
- [x] Fix: in-article CTAs were invisible (accent text on accent background) on 188 blog spots,
      caused by `.prose a` outranking `.btn`; now `.prose a:not(.btn)`
- [x] Fix: 72 pages scrolled sideways on a phone; `.post-wrap` mobile column was `1fr`
      (floors at min-content) instead of `minmax(0, 1fr)`
- [x] Fix: `.table-scroll` moved from `blog.css` to `index.css`, so `/api` and `/extension-privacy`
      actually get it; the three `/api` tables are now wrapped and focusable
- [x] Fix: forms that did nothing when submitted before hydration. Home and cleaner URL boxes are
      now real GET forms (`action="/print"`, `name="url"`); the account form disables its button
      until `useHydrated()`
- [x] Fix: `requireStripe` rejects a secret that is not `sk_`/`rk_` with `billing_key_invalid`,
      logging the prefix only; 4 new worker tests
- [x] Fix: stale prices, "$5" in the quota message and "$5/$29" in `llms.txt`, now $3.99/$19.99/$119
- [x] Fix: `audit-features` signup step clicked through hydration instead of racing it; the pricing
      step now probes `/billing/checkout` first so a config fault reports its own reason
- [ ] BLOCKED (user only): `STRIPE_SECRET_KEY` currently holds a Cloudflare API token (`cfut_…`),
      so every checkout 401s. Needs `cd worker && npx wrangler secret put STRIPE_SECRET_KEY` with
      the live `sk_live_…`, and the pasted Cloudflare token rolled since it went to Stripe.

## Review
- 117 client tests, 33 worker tests, tsc and oxlint clean.
- Live prices verified in the Stripe dashboard: Pro $3.99/mo, API $19.99/mo, Lifetime $119 once.
- Live customer portal login link returns 200.

# Phase 6 (2026-09-11): content gaps and conversion copy
- [x] Measured real coverage: 19 of 44 tools had no blog presence at all (relatedTools or cluster hub)
- [x] Five new clusters, 20 guides: `edit` (edit/crop/forms/compare), `slides` (PowerPoint both ways),
      `ebooks` (EPUB/MOBI/formats/DRM), `files` (image convert/compress, zip/unzip),
      `archive` (PDF/A, scan to PDF, PDF to Markdown, what survives time)
- [x] Fixed content that had rotted against the product, which mattered more than the new pages:
      - `privacy/password-protect-pdf` said outright that the site cannot encrypt and sent readers
        to Acrobat. Protect PDF ships AES-256. Section, FAQ and CTA corrected.
      - `privacy/redact-pdf-properly` taught a 7-step manual rasterise workaround with no mention
        of Redact PDF. Now leads with the tool, keeps the manual method as the explainer.
      - `from-pdf/pdf-to-powerpoint` said editable conversion "requires Adobe Acrobat Pro or a paid
        server-side converter". We are that converter, free for 5 files a month.
- [x] Tool coverage now 44/44. 177 prerendered pages, up from 152.
- [x] Conversion copy: hero no longer overclaims. It said "nothing is uploaded" while listing
      Protect, a server tool. A promise a careful reader can falsify is worth less than a precise
      one, and the whole positioning rests on being trusted about this.
- [x] Home promise row under the hero: free stays free, no trial that turns into a charge, cancel
      in one click. Billing conduct is the category's verified weak point.
- [x] Cluster cap in the content test raised 20 -> 24; the hardcoded "not in the future" date now
      compares against the real current date instead of a literal that expires.

## Review
- 44/44 tools reachable from the blog, 0 orphans.
- Static audit clean over 177 pages, 174 sitemap URLs.
- The three corrected posts were the highest-value change here: each was a high-intent page
  actively recommending a competitor for a job the product now does.

## Phase 10 (2026-10-03): international SEO and AdSense readiness
- [x] Expanded the locale pilot to seven languages: Spanish, Brazilian Portuguese, Hindi,
      Arabic, Bangla, Vietnamese, and Simplified Chinese, with 21 task guides and seven hubs.
- [x] Added statically prerendered localized URLs, locale/direction attributes, canonical and
      reciprocal hreflang, structured data, sitemap and llms.txt coverage, and in-site links.
- [x] Added visible content checks for length, metadata, FAQs, tool links, locale/topic parity,
      duplicate URLs and em dashes. The content describes English UI controls honestly.
- [x] Added /contact and linked it from the site footer. Rewrote privacy/cookie disclosures to
      accurately describe active GA4, Do Not Track behavior, local storage, Stripe, and future
      AdSense behavior. Preserved the AdSense publisher tag added on the updated remote main.
- [x] Checked WordPress email: plugin approved 2026-09-25. The first public release was committed
      to SVN on 2026-10-05 (trunk r3728871, tag r3728877); listing: https://wordpress.org/plugins/printxpdf/.
- [ ] Owner: verify AdSense Auto Ads/ad-serving settings and configure the appropriate consent
      message. Google requires a certified IAB TCF CMP for personalized ads to EEA, UK and Swiss
      users.
- [x] Owner: create the first SVN release for the approved WordPress plugin using username
      `affglad`; trunk r3728871 and tag r3728877 are live.
- [ ] After deployment, check new URLs in Search Console and track query/impression data by
      locale. Do not report rankings or search volume without measured data.

## Phase 11 (2026-10-03): Search Console SEO audit and localization expansion
- [x] Search Console (last 3 months): 12 clicks, 333 impressions, 3.6% CTR, average position
      42.8. Top observed queries include metadata redaction in PDF (38 impressions), Wi-Fi QR
      conversion (13), AZW3 to EPUB (10), and extract pages from PDF free (10).
- [x] Search Console indexing report (last updated Sep 21): 4 indexed, 174 not indexed; 159
      discovered but not indexed, 15 crawled but not indexed. No security or manual-action issue.
- [x] Search Console Links report currently shows 0 external links and 192 internal links.
- [x] Added an AZW3-to-EPUB guide for observed demand and clarified that metadata cleanup is
      separate from page-content redaction. Added seven practical English guides for observed
      conversion and document workflows.
- [x] Added Bangla, Vietnamese and Simplified Chinese guides and exposed all seven locale hubs
      in the primary language menu and footer. Fixed the localized article's two-column layout.
- [x] Fixed duplicate language links caused by appending locales already present in the data.
- [x] Added ten practical guides across the existing 23 clusters. Together they link to all 44
      tools and extend content coverage without inventing additional clusters.
- [x] Removed PDF catalog-level XMP metadata in the metadata-cleanup tool and added a regression
      test. Tightened copy to state exactly which metadata is removed and which is not.
- [x] Final local build generates 268 prerendered pages and 265 sitemap URLs. Static audit clean;
      rendered audit checked 265 routes at desktop and phone widths with no issues; tool audit
      passed 44/44; IndexNow accepted the 265 URL notification. Tests and diff checks pass.
- [x] Deployed to `main` (commit a0a1b48). Production sitemap responds 200 and contains 265 URLs;
      a newly added archive guide returns its dedicated prerendered title and H1.
- [x] Resubmitted `/sitemap.xml` in the verified Search Console profile. Status is Success, but
      the report still shows its prior read date (Sep 30) and 218 discovered pages until Google
      processes the new submission.
- [x] Requested priority crawling for the metadata-removal, AZW3-to-EPUB and Wi-Fi QR guides.
      Search Console accepted all three into its priority crawl queue; this is not an indexing
      guarantee. The first inspection reported each URL as unknown to Google with no sitemap yet
      attributed, consistent with Google's not-yet-refreshed sitemap report.
- [x] Re-notified IndexNow after deployment: 265 URLs, key verified live, endpoint returned 200.
      IndexNow does not notify Google.
- [x] Added a categorized directory of all 44 canonical tool pages to the public project README,
      creating a useful first-party reference from the GitHub repository to every tool URL. This
      is not an independent editorial backlink and should not be counted as earned authority.
- [ ] Earn independent relevant external references. Search Console previously reported zero external links.
      Do not mass-submit low-quality directories: Google's spam policy treats manipulative,
      low-quality directory links as link spam. A directory checked during this audit required
      account registration; another displayed a human challenge. Neither was submitted or bypassed.
      Prioritize genuine editorial, partner, community and product-discovery mentions.

## Phase 12 (2026-10-04): backlink and full SEO audit
- [x] Submitted one product listing each to The Free Tools Directory and The Tool Directory.
      Both acknowledged editorial review; neither is a live backlink yet. No paid placement,
      CAPTCHA workaround, or duplicate submission for all 44 tools.
- [x] Added `docs/BACKLINK-PLAN.md` with vetted opportunities, prerequisites, submission status,
      and an editorial outreach plan for specific tool pages.
- [x] Corrected reciprocal hreflang annotations across English, Spanish, Portuguese, Hindi,
      Bangla, Vietnamese, Chinese and Arabic guide hubs and articles. The static audit now checks
      uniqueness, canonical targets, self-links and reciprocity.
- [x] Removed build-date `lastmod` claims from unchanged sitemap pages, and omitted ignored
      `priority` and `changefreq` fields. Kept meaningful article update dates only.
- [x] Compacted `llms.txt` to point to language hubs and the sitemap instead of listing every
      translated guide individually.
- [x] Verified production build and static audit: 1,031 pages, 1,028 sitemap URLs, no issues.
      Representative browser audit checked 17 routes at desktop and mobile sizes; one external
      ad-quality tracker was reported as a broken image on the Hindi hub, not a site asset.
- [ ] Await editorial review of the two free directory submissions; pending does not mean a link.
- [ ] Publish these local changes before requesting IndexNow and checking Search Console again.
- [ ] Refresh Search Console's links report after publish; the last known report is dated
      2026-09-21 and is not a current measurement.

# Phase 7 (2026-09-11): launch review
- [x] Footer, Terms and Privacy name the operating company (LateNightBirds LLC), which is also the
      name buyers see on the Stripe payment page. New `site.company` config field, editable in admin.
- [x] LAUNCH BLOCKER: the Lifetime tier was broken in the client. `decodeToken` rejected lifetime
      keys, `planName` reported lifetime as "Free", and two more places labelled it "Pro".
      Centralised into PLAN_LABEL / PLAN_QUOTA with a regression test.
- [x] Refund window aligned across Terms, Pricing card, Pricing FAQ, Support x2 and the home row.
- [x] Extension guide no longer calls the working extension "a design demo".
- [x] `.promise-row` used an undefined token (`--muted` vs `--fg-muted`); stylesheet swept for others.
- [x] Verified: 44 tools claimed = 44 in nav = 44 on /tools; all 44 tool pages disclose browser vs
      server correctly with zero mismatches; OCR's advertised page limits are genuinely enforced.

## Review
- Lifetime, Pro and API all render their own name in the header badge and on the account page.
- Static audit clean over 177 pages. 117 tests.

# Phase 8 (2026-09-11): admin panel that can actually publish
- [x] Rules extracted from the vitest file into `src/content/validate.ts`: pure, dependency-free,
      and now run by three callers instead of one. CI asserts the same list is empty, the editor
      shows it while you type, and the Worker refuses a publish that would fail it. Added a fixture
      per rule, because a rule nobody has seen fail is a rule trusted on faith.
- [x] 92 posts migrated from TypeScript to JSON (23 files). Proved lossless by hashing all 179
      prerendered pages before and after: identical apart from the JS chunk filename, which moved
      only because index.ts gained the cluster-to-file map.
- [x] Worker admin API: PBKDF2 password check, 12-hour HMAC sessions on their own secret, rate
      limiting plus an IP lockout, and a revocation watermark. One atomic commit via the Git Data
      API rather than one commit per file.
- [x] Block editor for the body (13 types, reorder, delete), meta fields with live counters, FAQs,
      and related posts/tools as pickers so a cross-link cannot be typed wrong.
- [x] Verified in a browser: pushing the description to 191 chars turned the counter red, named the
      rule, flagged the post in the list, and disabled the publish button.

## Review
- The GitHub token stays a Worker secret; the browser only ever holds a session that expires.
- The Worker, not the client, decides which paths a publish may write.
- 135 tests (was 117), 52 of them in the Worker. tsc and build clean.
- Not built, deliberately: new clusters (23 of a max 24, and it would mean the editor rewriting
  index.ts), media uploads, tool CRUD, business dashboard.

# Phase 9 (2026-09-11): full suite audit
- [x] Ran everything: both typechecks, 135 app + 67 worker tests, build, static audit (177 pages),
      layout audit (174 routes x desktop and phone), tools audit (44/44), live features (21/21),
      worker health, CORS, robots, sitemap, noindex.
- [x] Fixed: the bare homepage answered 200 on all three hosts. `"/:path*"` does not match an empty
      path, so every route redirected to the apex except the one page most likely to be linked.
- [x] Fixed: only HSTS was set. Added nosniff, a referrer policy, X-Frame-Options and a
      Permissions-Policy that deliberately keeps `camera=(self)`, because Scan to PDF calls
      getUserMedia and the reflexive blanket deny would have broken it with nothing failing in CI.
- [x] Removed the GitHub Pages workflow: 38 consecutive failures, and succeeding would have been
      worse than failing.

## Review
- pdf-reader failed once at 43/44 and passed at 44/44 on a clean run. It was contention with the
  layout audit's browsers, not a defect; confirmed by running it alone and again in a full sequence
  rather than assuming.
- The CORS errors the tools audit logs for server tools are the allowlist working: the audit runs
  from localhost:4175, which is not an allowed origin.

## Phase 11 (2026-10-03): linguistic SEO and content-truth audit
- [x] Corrected guide copy that claimed direct HEIC-to-PDF support, EXIF auto-rotation, DPI and
      grayscale controls that the live JPG-to-PDF tool does not offer. Instructions now match its
      accepted formats and visible controls, including exact English labels on translated pages.
- [x] Clarified the compressor's Light, Medium and Strong behavior across the guide cluster; removed
      invented savings guarantees and custom resolution claims.
- [x] Rechecked mail-size guidance against current provider help pages; removed universal safe-size
      thresholds and marked business limits as account-specific.
- [x] Reduced overlapping guide intents, corrected misleading search snippets, fixed metadata
      lengths and refreshed dates for materially edited posts.
- [x] Verified 138 app tests, typecheck, production build (268 prerendered pages) and static site
      audit (268 pages, 265 sitemap URLs, no issues). Lint exits cleanly with existing React advisories.

# Phase 12 (2026-12-04): beat jellykit.site, retire plans for donations

## What jellykit has (surveyed 2026-12-04)
547 browser-only tools in 12 categories: Images 99, PDF 61, Data 38, Developer 134, Text 68,
Design 45, Files 17, Utilities 91, Business 32, Social 33, Security 36, Media 41 (many listed in
several categories). Money: Buy me a coffee plus sponsor slots. Site: Cmd+K search, favourites,
recent files, universal drop zone, 15 languages, PWA.
They have NO OCR, NO PDF to Word/Excel/PowerPoint, NO PDF/A, NO ebooks, nothing server-side.

## Where we stood
44 tools, 8 categories (6 of them PDF). Stripe Free/Pro/API/Lifetime plans, 5 free server jobs.

## Plan
- [x] Donations replace plans: Worker `/donate/checkout` (one-off Stripe Checkout, $1-$500),
      `/billing/checkout` answers 410, free server quota is a 60/month fair-use ceiling, a
      lapsed key falls back to free instead of a 402. Earlier subscribers keep portal and keys.
- [x] DonateBox under every finished job (ResultList), `/donate` page, `/pricing` redirects,
      header/footer/account/API/WordPress/Support/Terms copy, OCR cap 200 pages for everyone.
- [x] Content sweep of old plan copy in guides and tool content (subagent).
- [x] Kit framework: declarative tool specs (text, files, none) with live output, copy,
      download, image previews; one lazy chunk per category.
- [ ] New categories: Text, Developer, Data, Design, Calculators, Business, Media, plus wider
      Images and Files. Target: well over 150 working tools, every one tested.
- [x] New PDF tools (19): n-up, booklet, header/footer, Bates, reverse, odd/even, interleave,
      insert blank pages, remove blank pages, resize, margins, text/Markdown to PDF, PDF info,
      page counter, word counter, extract images, grayscale, add image.
- [x] Better existing tools: merge takes pages per file and pads for duplex, split adds odd/even
      and halves, compress adds custom dpi/quality and black and white, watermark adds own
      colour and three letterings. (Live watermark preview not done.)
- [x] Site: Cmd+K / "/" tool search, favourites and recent tools, category pages
      (/tools/category/<cat>, prerendered, in the sitemap), chips with counts, header menus
      capped at 6 per category, home category grid, donation card after custom-tool downloads.
      (Universal drop zone on home not done.)
- [ ] Verify: tsc, tests, build, audit:site, audit:tools, browser check of new tools.

## Phase 12 review (2026-12-04)
- Tools: 44 → 285 tool pages (plus aliases) in 18 categories. New kit tools: PDF 19, image 21,
  text 21, social 9, developer 24, privacy 14, data 20, files 9, design 15, calc 23,
  business 8, media 12. Every kit category has its own unit tests.
- Checks on this working tree: app tsc clean, oxlint clean (warnings only, pre-existing),
  432 app tests pass, Worker tsc clean and 71 Worker tests pass, `npm run build` passes and
  prerenders 1244 pages. Search, category pages and header widths checked in the browser.
- Not run: audit:site, audit:layout, audit:tools, audit:features. The social canvas tools and
  the design tools' PNG output were not tried in a real browser.
- BLOCKER found at the end: this checkout is 197 commits behind origin/main (last local commit
  2026-10-04, origin/main 2026-11-16). Upstream touched 30 of the same files and added per-tool
  browser quotas and a ten-download free allowance, which conflicts with the donation model.
  The main JS chunk is 6.3 MB here because Header imports every localized guide; origin/main
  already dropped that import. Nothing is committed; integrating needs a merge and the user's
  call on the quota question.

## Phase 12 merge (2026-12-04)
- Work committed on branch `phase-12-donations-and-tools` and merged with origin/main (197
  commits). Upstream's ten-files-per-tool browser allowance, its banner and its /pricing
  redirects are removed; downloadBlob is plain again, downloadAll saves files in sequence.
  Home promise row and server card rewritten for donations.
- After merge: tsc clean, lint clean, Worker 71 tests pass, app 430 of 435 tests pass. The 5
  failures (content.test, localized-guides.test) are identical on origin/main itself: upstream's
  web-print guides link a `website-to-pdf` tool that does not exist and six are under 450 words.
- Build passes, 2171 pages, main JS 507 KB (live 437 KB). audit:site clean after fixing two
  long category descriptions and a stray link in Markdown to HTML copy.
- Browser-checked: Open Graph image, social resizer, profile picture, placeholder image,
  gradient CSS, search, category pages.
- Not run: audit:tools and audit:layout. Playwright 1.63 needs chromium build 1243 and only
  1255 is installed; needs `npx playwright install chromium` (user approval for the download).
- Not pushed, Worker not deployed.

### Audit results, 2026-12-04
- audit:tools 44/44, audit:site clean on 2171 pages, 435 unit tests pass, tsc and lint pass.
- audit:layout loaded all 2168 sitemap routes at 1280px and 390px. Found 13 Spanish guides whose
  long CTA button ran off a phone screen; fixed with `.btn-wrap` and rechecked on those 13.
- Also fixed on the way: the prerender `$&` replacement bug (React #418 on /tools/curl-to-fetch).
- Merged `fix-web-print-guides-content` (also open as PR 1 against main).
- Released: PRs 2 and 3 merged into main (da38e14), Vercel deployed it, Worker deployed as
  version fad5c83b. Live /donate hands off to Stripe Checkout (checked without paying).
- Still open: existing Stripe subscriptions must be cancelled in Stripe.

## Phase 13 (2026-12-04): Light table redesign, built and verified, waiting for release approval

Spec: `docs/superpowers/specs/2026-12-04-light-table-design.md`.
Steps: `docs/superpowers/plans/2026-12-04-light-table.md`.

- [x] 1. Branch and SEO baseline
- [x] 2. `table` design preset, self-hosted fonts, tokens
- [x] 3. Contrast sweep across pages, desk and daylight
- [x] 4. Carry a dropped file between pages
- [x] 5. Home page
- [x] 6. Quiet tool pages, next actions
- [x] 7. Tools index as drawers
- [x] 8. Full verification and record (release itself still waits for the owner)
- [x] Organized header menu (added 2026-12-04: keep every link for SEO, less clutter; runs after the theme task)
- [x] New PX logo everywhere (added 2026-12-05; runs before the menu task)

### Review (2026-12-05)

Branch `redesign-light-table`, 22 commits on `main`, not pushed. One final review across the
whole branch replaced the per-task reviews after the owner asked to go faster. It passed the work
with three important handoff bugs and fourteen minor findings, all fixed before verification:

- The handoff is single-use. `takeHandoff` always clears, and a handoff no page took is dropped
  on the next route change (`handoffRouteChanged` in `Layout`), so a file never reappears later.
- The tray's actions come from `TOOLS` and each tool's `accept`, visible tools only. `.xls`,
  `.htm`, `.gif`, `.heic`, `.svg`, `.pptx`, `.epub` and the rest reach tools that take them; a
  server tool says "uses our server"; a file nothing takes is told so instead of getting a dead
  button. Several files are all handed over, multi-file tools take all they can use, Merge comes
  first for several PDFs, and the tray says how many a one-file tool leaves out.
- No next actions after `protect-pdf` or `pdf-to-pdfa`; alias pages are read as their base tool.
- Smaller fixes: PageStrip destroys its pdf.js task, the drop veil counts enter and leave so Safari
  does not flicker, an always-mounted live region and focus on the tray heading, the compress level
  label no longer points at a hidden select, CleanDemo stays still under reduced motion, the theme
  toggle hydrates from the published default and has `aria-pressed`, an inline script paints a
  saved theme before the app loads, prerender preloads the latin woff2 faces of the table design,
  the home card counts only file tools as running in the tab, and `seo-snapshot.mjs` refuses an
  empty snapshot.

Verification on a local build: `npm test` 480 passed, worker 71 passed, tsc and lint clean (12
warnings, the same as before), build 2,171 pages, SEO snapshot "No SEO differences" over 2,171
pages, audit:site no issues, audit-contrast fine, audit:tools 44/44 (screenshots refreshed),
audit:features 21/22 locally. audit:layout found no layout issues; its 150 findings are all from
the AdSense script (a report-only frame-ancestors notice and three ad-quality pixels).

Left for the release: audit:features against production (the donate step needs the Worker, which
does not answer a localhost origin), then `npm run indexnow`. Full report:
`.superpowers/sdd/final-fix-report.md`.

## 2026-12-06: JPG to PDF preview, rotate and crop (visitor request)

Branch `jpg-to-pdf-edit`, from `main`.

- [x] Preview grid for `jpg-to-pdf`, with rotate, crop, reorder and remove per picture
- [x] Crop dialog (native `<dialog>`): drag, 8 handles, shape presets, arrow keys
- [x] `imagesToPdf`: EXIF orientation honoured (phone photos used to land sideways), turns are
      lossless, a crop redraws the picture so the cut part is gone from the file
- [x] Tool copy, and the "combine images and PDFs" guide in en, es, hi and pt-BR, which said the
      converter ignores orientation

Review: `npm test` 493 passed, tsc and lint of `src` clean of errors, build 2,171 pages,
audit:site no issues, audit:tools jpg-to-pdf passed (screenshot refreshed). In the browser with an
EXIF-6 JPG, a PNG and a WebP, rendered PDF pages matched the previews for 0/90/180/270, crop plus
turn included; the unturned and turned JPG bytes are embedded untouched; Escape closes the dialog
and returns focus; no overflow at 375 px.

Noticed, not changed: the same guide's "Convert" step says the tool can give one PDF per image. It
only makes one multi-page PDF.

## 2026-12-25: SEO, translated guides served their hub (branch fix/seo-translated-guides)

- [x] Root cause: `src/pages/localized/*.tsx` kept hand-written import lists without rolling-40..50,
      so 105 of 228 guides per locale (735 URLs) rendered the hub, then added noindex and pointed
      canonical at the hub. Pages now load `src/content/generated/`, written by gen-seo from
      `LANGUAGE_PACKS`, the same list the sitemap uses.
- [x] Fixed the faults that hid behind it: 14 guides crashed on malformed blocks, broken links to
      /pricing and /tools/undefined, repeated paragraphs, raw tool slugs, hardcoded article dates.
- [x] Unknown URLs now 404 (the rewrite to the app shell covers only /account and /admin).
- [x] Guards: audit:site flags duplicate h1, content test flags malformed blocks, prerender fails
      on a render error.
- [ ] Release, then `npm run indexnow` and request re-indexing in Search Console.
- [ ] Not fixed in code: few backlinks (20 referring domains), 1,596 translated pages on a young
      domain, Vercel Security Checkpoint answering non-verified clients with 429.

Review: build 2,171 pages, audit:site no issues, 493 tests (two hit the 5 s timeout under load and
passed on rerun), worker 71, tsc clean. SEO snapshot differences are on translated pages only.

### Search Console readings, 2026-12-25 (URL-prefix property, data to 12/21)
- Indexed 992. Not indexed 1.2K: discovered, never crawled 1,004; noindex 99; crawled, not indexed 91;
  alternate canonical 9. One URL indexed though blocked by robots.txt.
- The noindex list holds 85 translated guides (the hub fault fixed above, plus two retired image-guide
  addresses) and 14 print/sign-in URLs that are meant to be hidden.
- [x] 301 the seven retired image-guide addresses to `images-to-pdf` (vercel.json, takes effect on deploy).
- Of the 1,000 listed uncrawled URLs: 827 translated guides, 103 tool pages, 70 blog posts.
- 3 months: 889 clicks, 31.5K impressions, position 45.5. Most clicks are searches for the brand name.
- External links 423: wordpress.org 315 and github.com 86, mostly to /privacy and /terms.
- [ ] Decide: hold translated guides out of the sitemap/index until tool pages are crawled.
- [ ] After release: request re-indexing and validate the noindex fix in Search Console.

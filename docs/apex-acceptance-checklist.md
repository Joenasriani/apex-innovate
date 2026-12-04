# Apex Innovate – Current release and acceptance register

## Released – `header-fonts` merged to main and deployed to production (4 December 2026)

Owner approved the merge and production release on 4 December 2026. Includes everything from `dot-mark` and `smooth-nav` below, first time live. Previous production: `dpl_6kDJ8RCnY9oPeUNHssBzq9LXsrd6` (commit `1d1e053`); previous main kept at branch `oldmainbackup` (`0ec1d43`).

- Secondary-page header identical to the homepage: Oxanium now loaded via `next/font` (the remote `@import` in globals.css was dropped by the CSS build, so the brand mark fell back to Arial); nav in Arial at 13.5px (12.5px ≤600px).
- Header solid #0a0c0b and excluded from the page crossfade, so it never ghosts between pages.
- Service rows (desktop ≥901px): number and title raised 12px; first bullet line level with the title's first line.
- Navigation: internal page links on Contact/Privacy/Terms load as real pages (always at the top, fresh scroll, crossfade); links to the current page glide to the top; homepage logo glides to the top. Fixes visitors landing mid-page after client-side routing.
- Verified on the preview, desktop Chrome: 16-link click-through from the page bottom (pages open at top, sections land 16px under the header, same-page links glide to top, Back restores position). Not yet verified: mobile, Safari.

## Merged to main – `smooth-nav` (4 December 2026; production deployment not yet verified)

Owner asked for these and approved the merge on 4 December 2026. Merging does not establish live status.

- Smooth scrolling on Contact, Privacy and Terms (`public/apex-smooth.js`, built from `src/motion/apex-smooth.ts` by `npm run build:smooth`, run in `prebuild`). Reduced motion keeps native scrolling.
- Sticky header on all pages with a blurred dark backdrop; it keeps its place during the cross-page crossfade (`view-transition-name: site-header`).
- Crossfade between pages via cross-document view transitions (supporting browsers; others navigate as before).
- Links from secondary pages to homepage sections (Company, Services, Ventures, About) hand the target to the homepage, which shows the hero settled (no intro replay, no reveals hidden on the way, no fallback-mark flash) and glides to the section, stopping 16px under the header. URL hash is set after the glide ends.
- Fallback CSS `</ai>` mark only fades in if the dot mark has not loaded within 1.6s.
- Verified in the browser on desktop: Contact → Services, Contact → Ventures, Privacy → Company and homepage Ventures all land 16px under the header; smooth wheel scrolling on Contact. Not yet verified: mobile, Safari, Back button.

## Merged to main – `dot-mark` (4 December 2026; production deployment not yet verified)

Owner approved the preview and asked for it to be merged on 4 December 2026. Previous main is preserved at branch `oldmainbackup` (commit `0ec1d43`) for rollback. Merging does not by itself establish live status: production deployment is to be released and verified separately.

Follow-up changes after the first preview, same day, owner-reviewed on the preview:
- Desktop hero: text block vertically centred on the same line as the dot mark (mark centre at 48% of hero height), removing the empty band under the nav; "Apex Innovate FZE LLC" line pinned to the hero bottom. Mobile layout unchanged.
- Contact, Privacy and Terms now use the same dark palette (CSS variables and form field overrides appended to `src/app/globals.css`); fonts, layout, copy and links unchanged. Verified in the browser on desktop for Contact and Privacy; Terms shares the same styles. Mobile and a contrast pass on these pages not yet checked.

Original dot-mark record (4 December 2026):

Owner request (4 December 2026): a calm, dark homepage in the manner of 21vc.com with a 3D dot logo, keeping the existing fonts. Branched from `main` at `0ec1d43`. Was preview only at the time of writing; since merged (see above). Makes no claim about live state.

- Hero: near-black hero, no copper photograph. The `</ai>` brand mark is drawn as a point cloud (plain canvas, no three.js) sampled from the real Oxanium 800 glyphs, brackets and slash in off-white, "ai" in #c88760. Dots assemble on load, then the mark turns slowly and follows the pointer. Pauses off-screen and in hidden tabs. Reduced-motion visitors get one still frame. If canvas or Oxanium is unavailable the same mark stays as CSS text.
- Theme: homepage only, dark palette via CSS variables (`--paper` #0a0c0b, `--ink` #eceee9, text accent #c88760 for AA on dark). Buttons stay #9C5A35 with white text (5.35:1). Typography unchanged: Arial body, Oxanium brand mark and wordmark.
- Copy, headline "Ideas with forward intent.", services, approach, training, ventures, Ask Apex, footer and links unchanged. Hero image helper lines removed from `src/app/astra-reviewed/route.ts`; the artwork bytes and the `/apex-art` route are untouched and still serve the venture banners.
- Departures from the handoff, now accepted by the owner on merge: the approved light editorial homepage and the copper hero photograph are no longer shown on `/`. Contact, Privacy and Terms were light at first and have since been themed dark (above).
- Verified locally: type-check and lint pass; desktop (1440), mobile (390) and reduced-motion renders; every section legible on dark; no console errors. Not yet verified: Vercel preview build, real-device performance.

## Current approved application and release – 2 December 2026 (our-ventures)

- Application commit `1d1e053b81e474fa25a7c968864122b289e5d2c4`; production deployment `dpl_6kDJ8RCnY9oPeUNHssBzq9LXsrd6`, READY, aliases `apexinnovate.ae`, `www.apexinnovate.ae`; released directly from main at the owner's instruction. Verified locally on desktop and mobile (nav fits on one line at 390px) and on production (llms.txt shows the new heading and intro).


- Owner request: the homepage projects section is renamed "Our ventures" (was "Selected projects"), since the platforms are Apex's own ventures, not client work. Intro now "Digital platforms and products we develop and run ourselves." Nav label "Projects" becomes "Ventures" on the homepage and React pages (anchor `#projects` unchanged); structured-data list name, llms.txt heading and the Ask Apex chip label updated to match. Terms wording unchanged.

## Previous approved application and release – 2 December 2026 (training-lead)

- Application commit `f07f349b02387e20eb6da859ecc7c32d9c6d70d8`; production deployment `dpl_FkpNdovJF3xjfo24hHJ3hGKxbrgy`, READY, aliases `apexinnovate.ae`, `www.apexinnovate.ae`; created through the Vercel API at the owner's instruction to fix on main directly (no preview review). Verified on the production domain: label "FOUNDING TEAM", new intro text, no "2016" or "100" in the training section.


- Training section: intro reworded to lead with who was trained; the "more than 100" figure and all "since 2016" dating removed at the owner's request (the company was registered in 2025, so a standalone year could read as company age). Right-hand label "SINCE 2016" replaced with "FOUNDING TEAM". Intro: "Our founding team has trained staff at government entities, companies and universities across the UAE and the region in visual communication, multimedia production, digital media and creative technology, directly and through academic partners."

## Previous approved application and release – 2 December 2026 (training-experience)

- Application commit `2dbd42d09e19bdc207456caa6542a5a153fa4de4` (merge of `training-experience`); production deployment `dpl_CWoJqpsvdqZr6dTRXmxXPGWZsrfJ`, READY, aliases `apexinnovate.ae`, `www.apexinnovate.ae`; created through the Vercel API after owner approval of the preview. Verified on the production domain: new section heading, both column headings, 31 entries (19 marked `is-extra`) and the "Show all 31" toggle are in the homepage HTML; the site CSP permits the inline toggle handler.


- New homepage section (id `training`, between collaboration and selected projects) listing all 31 government and company training engagements from the owner's verified training record (15 government/public sector, 16 companies, media and education), each with the team trained. Data in `trainingExperience` in `src/data/config.ts`.
- Framed as founding-team experience since 2016 ("directly and through academic partners"), not as company client history; the company was registered on 3 December 2025. Names as plain text, no logos. Duplicate entries for the same Abu Dhabi Culture / National Theatre engagement merged into one; SAE Dubai and Abu Dhabi merged.
- Media production brands and videos were considered and not included (owner: list only training engagements). Workshops are shown as past experience, not offered as a new service.
- Removed links to the founder's personal website from Terms and the Ask Apex founder answer at the owner's request; the founder's name remains in Terms.
- Owner review changes: no divider under the last name in each column; heading "Experience across government and industry" with column headings "Government teams we've trained" and "Companies & institutions we've trained" (makes clear the team delivered the training); the six strongest names lead each column and the rest sit behind a "Show all 31" toggle (all 31 remain in the HTML).
- Verified locally: type-check, lint, build; 12 names visible collapsed, 31 expanded, toggle text and aria-expanded update, no console errors, desktop and mobile; Terms no longer contains the personal-site link.

## Previous approved application and release – 2 December 2026 (commercial-wording)

- Application commit `2bdaa90705be790a99f77b08885f7fda4e96d8e7`; production deployment `dpl_C4tvUQLytRJP7gHtC6mGajsWRRQt`, READY, aliases `apexinnovate.ae`, `www.apexinnovate.ae`; created through the Vercel API after owner approval. Verified on the production deployment: homepage HTML contains the new hero subtitle, About paragraph, collaboration heading and modes line, and closing note.

Owner-approved wording from an external audit, adjusted: states commercial availability (commissions, consultancy, partner delivery) without a procurement-style block. Copy moved into `companyPositioning` in `src/data/config.ts`.

- Hero subtitle: "AI, software, consultancy and creative technology for businesses and organisations." (was "Intelligent solutions, digital products and creative experiences for businesses.").
- About: second paragraph now "We provide consultancy, development and creative production services, transforming business requirements into intelligent systems, digital products and engaging experiences."
- Collaboration heading "Your partner in project delivery."; client list unchanged (no government or unverified client types added); new line "We take on independent project commissions and join agencies and technology partners as a specialist on their projects, across strategy, design, development and implementation."
- Closing section: headline "What's next for your business?" kept; note now "Connect with us for project commissions, consultancy, proposals and partnerships."
- Unchanged: design, services, projects, Ask Apex, contact flow, metadata description.
- Verified locally: type-check, lint and build pass; rendered copy checked on desktop.

## Previous approved application and release – 2 December 2026 (fix-ask-apex-overlap)

- Application commit `15d98787d555857d17e5dee02549c6b7b9376046`; production deployment `dpl_AJPy72zFDyrAGReFkEUseUzb7h84`, READY, aliases `apexinnovate.ae`, `www.apexinnovate.ae`; created through the Vercel API with the owner's authorisation after owner acceptance on the preview.

- Footers (homepage and shared React footer) get 96px bottom padding (84px on phones) so the last line is never under the Ask Apex launcher.
- Phones: launcher 48px (from 56px); it tucks away while the visitor scrolls down and returns after a 0.7s pause, on scroll up, within 120px of the page end, on focus, and while the panel is open. Reduced-motion users keep it fixed in place.
- Verified locally: tuck while scrolling down, return after pause and on scroll up, visible at page end, opens normally; desktop and phone footers clear of the launcher on homepage and contact page.

## Previous approved application and release – 2 December 2026 (fix-footer-cta)

- Application commit `4d2591d59c4463cd0b2a97425d38fd766a75e3fe`; production deployment `dpl_mABaCAyirYew4TcpLcpnzxN7BMik`, READY, aliases `apexinnovate.ae`, `www.apexinnovate.ae`; created through the Vercel API with the owner's authorisation.

- Owner report: the closing "Discuss your project" button and note did not appear until the page was tapped. The footer reveal hid them until a scroll trigger fired, which some renders (e.g. mobile long screenshots) never do. The footer note, button and headline are now never hidden; the note and button only ease up into place. Scroll triggers are re-measured after `load`.
- Owner request: one button colour site-wide. React pages' `--accent-text` changed from #C88760 to #9C5A35 (contact "Send enquiry" button, labels and kickers now match the homepage, Ask Apex and AA contrast); hover #7F4828. Brand mark keeps #C88760.
- Verified locally: build passes; hero, footer, Ask Apex and contact buttons all compute to rgb(156,90,53); footer CTA visible without scrolling.

## Previous approved application and release – 2 December 2026 (Services)

- Application commit: `1862722994fdf56da822d6d4ec6289e3c3a2e584` on `main` (merges `b2b-services` at `4ccbbfd`).
- Production deployment: `dpl_EnyLPv33z5bbJD6532stnY6Ed4Y5`, state READY, aliases `apexinnovate.ae`, `www.apexinnovate.ae`, `apex-innovate.vercel.app`; created through the Vercel API with the owner's authorisation.
- Verified on the production deployment: `/llms.txt` lists "## Services" and "[Company and services]".
- Contents: see `b2b-services` below. Everything in the previous release remains.
- Open: real-device motion check. (Contact button contrast fixed in `fix-footer-cta`.)

## Previous approved application and release – 2 December 2026 (motion layer + Ask Apex)

- Application commit: `6d9282e71e3bcb343c9f34eb2d0d35c17f240bb5` on `main` (merges `3dapex` at `55480f9` and `desk-refresh` at `ee012a7`).
- Production deployment: `dpl_J1HopfAd9NCJAE1nm6gba6BFS6nt`, state READY, aliases `apexinnovate.ae`, `www.apexinnovate.ae`, `apex-innovate.vercel.app`. Created through the Vercel API with the owner's explicit authorisation (2 Dec 2026) instead of the "Deploy production" workflow; same project, production target and environment.
- Verified on the production deployment: `/apex-desk.css` serves the Ask Apex stylesheet and `/apex-motion.js` serves the motion bundle.
- Contents: homepage motion layer and #9C5A35 text/CTA accent (see `3dapex` below); Ask Apex question window (see `desk-refresh` below). Retrieval logic, public answer library, Include-my-questions prefill and the visitor-sent enquiry flow unchanged; direct email delivery remains disabled.
- Open: real-device check of motion performance on owner phone and laptop; the contact page "Send enquiry" button still uses #C88760 with white text (below AA) and is not part of this release.
- Known build behaviour: a Vercel build can fail transiently in `next/font` while fetching Google Fonts ("Cannot read properties of null"); a rebuild of the same commit succeeds.

## Previous approved application and release – 30 November 2026

30 November 2026 – production application commit `32921a6234a6c9fabe845e31c34474e6e11ccf1a`, GitHub Actions run [46472974316](https://github.com/Joenasriani/apex-innovate/actions/runs/46472974316) completed successfully; Vercel deployment `dpl_nf7usdKu5mAYxeo8t7JFnqPM6hpn` READY. PR #26 (`1ad0e34d94c1d9917b547bb95321bae36748a6cd`) previously published through successful run 46470141037. The latest spacing-only commit followed PR #26. Documentation commits after this application SHA do not imply a new production deployment.

- Company-first positioning: artificial intelligence, innovation, software development and creative technology; headline “Ideas with forward intent.” Six capability pillars, 40 services, Discover/Define/Develop/Evolve approach. Selected projects support rather than limit client capabilities.
- Preserve original hero and venture banners, lowercase Oxanium brand, light editorial design. Accent #C88760, white CTA text and Desk controls. White-on-orange contrast approximately 2.96:1, below AA normal-text contrast and slightly below 3:1 non-text benchmark.
- Footer navigation: About (homepage company section), Privacy, Terms. Copyright follows navigation. Legal registration details and discreet founder information remain in Terms & Conditions, not repeated in footer.
- Contact: connect@apexinnovate.ae and existing UAE/Lebanon WhatsApp links. Enquiry prepares visitor-sent email; no automatic submission. Mobile contact directory aligned in compact rows; desktop three-column directory. Section separation after enquiry: desktop clamp(56px,6vw,88px), mobile 48px. Resend endpoint disabled pending explicit activation; no paid API added.
- Apex Desk: local browser retrieval, 260 answers and 498 indexed patterns; all 498 passed previously recorded isolated routing tests. Optional visitor-controlled sessionStorage transfer to editable enquiry. 25% glass, 4px blur, 36px visible mobile launcher and 44px target. No automatic message sending or chat server persistence.
- Four canonical pages: https://apexinnovate.ae/, /contact, /privacy, /terms. About is an anchor, not another page. Sitemap at /sitemap.xml; robots allows crawling and references sitemap. /llms.txt is a separate discovery resource generated from shared data. Organization, Service, OfferCatalog and ContactPoint maintained in src/lib/seo.ts.
- Selected project destinations in current source: https://robomarket.ae, https://ideavent.ai, https://visual-framework-system.vercel.app. Earlier IdeaVent contract specifies ideavent.ae; external destination reconciliation remains open. Do not silently change.
- Latest production READY and Actions success verified. Owner screenshot confirmed live desktop Contact before spacing-only update; independent rendered post-update desktop/mobile acceptance, external links, mailbox delivery, search indexing/recrawl, legal sufficiency and accessibility contrast remain separate checks. No claim of full browser acceptance. Analytics and full Arabic localisation deferred.

## Released – `b2b-services` (merged 2 December 2026)

Owner-requested B2B restructure of the homepage, branched from main at `b8f5696`. Preview only. No service, approach or company copy removed; all visible facts come from `src/data/config.ts`.

- Wording: "Capabilities" → "Services" in the main nav (homepage and shared header), section heading "Our services", hero link "Explore our services", enquiry form placeholder "Select a service", `llms.txt` heading and the OfferCatalog name. Anchor `#capabilities` and data/variable names unchanged so existing links keep working.
- Hero: primary "Discuss your project" button (to /contact) under the subtitle beside the services link.
- Services: tender-style rows — number, title and summary on the left; the complete service list on the right in two columns (one on phones). Every existing bullet retained.
- Approach: numbered 01–04 timeline (two columns on tablets, one on phones).
- A "Company facts" block and downloadable capability statement were previewed and removed at the owner's request (too corporate).
- Readability: nav 13.5px, eyebrows 11px, service lists 15px in darker grey; body greys darkened slightly.
- Not added (needs owner facts): sectors served, client names/results, certifications, engagement models.
- Verified locally: type-check, lint and production build pass; desktop and mobile full-page screenshots; Owner accepted the remaining changes on the preview (2 Dec 2026).

## Released – `desk-refresh` (merged 2 December 2026)

Owner-requested redesign of the website question window, branched from main at `55480f9`. Preview only. Answer retrieval, the local public answer library, the "Include my questions" contact prefill and the visitor-sent enquiry flow are unchanged; no question text leaves the page.

- Visible name changed from "Apex Desk"/"</ai> Desk" to "Ask Apex" with the subtitle "Quick answers about our services" (element id `apex-desk` and file names unchanged). Privacy Notice section renamed to match, with the same facts.
- Solid paper panel replaces the translucent frosted panel (page text no longer shows through); single × close in the header, launcher hidden while open, Escape and scrim tap close.
- Phones (≤600px): full-width bottom sheet over a light scrim; round 56px launcher. Desktop: "Ask Apex" pill launcher.
- Four suggested questions (overview, AI training, getting started, WhatsApp) answered by the same local library as typed questions; removed after the first question.
- Visitor bubbles, send button and launcher use #9C5A35 (white 5.35:1, AA); reply bubbles white with hairline border; thin input border with copper focus ring.
- Footer line "Prefer a person? WhatsApp · Email" (UAE WhatsApp and connect@apexinnovate.ae, as already published on the contact page).
- Verified locally: production build passes; desktop and mobile screenshots of closed, open, chip answer, typed answer and contact-handover states; no console errors. Owner accepted on the preview (2 Dec 2026).

## Released – `3dapex` (merged 1 December 2026)

Owner-requested motion and craft candidate, branched from main at `d173860`. Preview only; merge or deletion is the owner's decision. Not a production release and makes no claim about live state.

- Homepage motion layer `public/apex-motion.js`, built from `src/motion/apex-motion.ts` by `npm run build:motion` (runs automatically before `dev` and `build`). Loaded deferred after the complete static HTML; text, metadata, canonical/robots logic, structured data and Apex Desk unchanged.
- Hero: a single WebGL2 shader lights the original copper artwork (light pass on load, slow ambient light, pointer and scroll depth, fine grain). The texture is the same approved hero asset through the existing image optimiser; artwork bytes and the static `<img>` fallback are untouched. Rendering pauses off-screen and in hidden tabs; context loss falls back to the image.
- 3D stage explorations (sculpture, summit journey, bronze pyramid) were built and previewed on this branch on 30 Nov – 1 Dec 2026 and removed at the owner's request; the candidate is the motion layer only, with no three.js dependency.
- Typography and layout motion: GSAP (free licence incl. SplitText) masked line reveals with authored easing, drawn section rules, staggered capability and project reveals, banner clip reveal with in-frame drift; Lenis smooth scroll (Desk excluded).
- `prefers-reduced-motion: reduce` receives the unchanged static page; a 2.4 s CSS failsafe reveals hero text if the script does not run.
- Contrast: text accent and CTA background moved from #C88760 to #9C5A35 (white 5.35:1, on paper 5.03:1, AA). Brand mark, Desk and decorative uses keep #C88760.
- Verified locally: type-check, lint and production build pass; desktop, mobile and reduced-motion stills reviewed. Bundle 156 kB minified / 61 kB gzip, deferred. Rendered with a software GPU in headless Chromium only. Real-device GPU performance and battery, Vercel preview rendering on owner devices, and owner visual acceptance remain open.

## Earlier evidence

Historical acceptance evidence, including PRs #18–25, prior Search Console inspections, PageSpeed results and isolated Desk tests, remains available in the application revision `32921a6234a6c9fabe845e31c34474e6e11ccf1a` of this register. Earlier indexing, accessibility and performance results are not claims about the latest production build.

## Release procedure

Branch from `main`; build-test the branch; publish a Vercel preview for owner review; merge the reviewed branch into `main`; deploy `main` to production through `.github/workflows/deploy-production.yml` or, with the owner's authorization, a Vercel API production deployment of the exact `main` SHA; verify READY state, exact SHA and assigned production domains; record the release here and update the AGENTS.md baseline. Documentation-only changes need not trigger an application release. If a build fails in `next/font` while fetching Google Fonts, rebuild the same commit once.

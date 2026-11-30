# Apex Innovate – Continuity guide

Apex Innovate FZE LLC is a UAE-based artificial intelligence, innovation, software development and creative technology company focused on business collaboration and digital solutions. The public positioning approved on 30 November 2026 puts client capabilities first and selected projects second. Preserve the approved light editorial design, original copper hero and three original venture banners, lowercase Oxanium brand, and both WhatsApp contact channels. The main public email is connect@apexinnovate.ae, displayed on the Contact page alongside WhatsApp. In the merged PR #24 source, the project enquiry form prepares an email for the visitor to send. The selected projects are RoboMarket (https://robomarket.ae), IdeaVent (https://ideavent.ai), and Visual Framework (https://visual-framework-system.vercel.app).

## Approved source map

- Homepage: `src/app/astra-reviewed/route.ts`, served at / via the main route.
- Contact, Privacy and Terms: `src/app/(main)/`; shared layout components in `src/components/layout/`.
- Company and venture copy: `src/data/config.ts`, `src/data/ventures.ts`.
- SEO and structured data: `src/lib/seo.ts`, `src/app/layout.tsx`, sitemap, robots and proxy.
- Original artwork: `source-assets/astra-preview.html` and media route. Preserve artwork bytes.
- Approved brand: lowercase Oxanium code mark and wordmark, original light editorial design.
- Production release: existing authorized GitHub Actions workflow `.github/workflows/deploy-production.yml`, existing RoboMarket team Apex project. Preview deployments are not production releases.

Current task status and verification evidence: [acceptance register](apex-acceptance-checklist.md). Historical engineering and evidence records are retained in the Git revision `0745f45d6f6979c79511fb6677d60f983396451a` of these documents. Historical observations describe their respective dates, not current operating conditions.

## Approved corporate content – 30 November 2026

Company first, client opportunities and capabilities next, selected projects as supporting work. Six public pillars: Artificial Intelligence & Automation; Innovation & Strategic Consultancy; Software & Product Development; Creative Technology & Digital Experiences; Digital Commerce; Marketing & Brand Communication. Approach: Discover, Define, Develop, Evolve. Corporate information is linked from the footer to the Terms company section. Keep public copy free of licensing history; the eight current licensed activities are recorded in Terms. Do not infer registered capital from the proposed correction; the official records omit the amount. Formal training is not advertised. Preserve design until the separately planned redesign.

## Corporate discovery

Corporate search metadata and Organization, Service, OfferCatalog and ContactPoint data are defined in `src/lib/seo.ts`. The public `/llms.txt` route derives its content from `src/data/config.ts` and `src/data/ventures.ts`. Keep these sources synchronized and distinguish selected projects from commercial capabilities. Current production release evidence is maintained in the acceptance register.

## Current release continuity

PR #24 merged into `main` on 30 November 2026. Latest verified production remains PR #23 until the authorized workflow publishes the new application. See the acceptance register for exact SHAs and evidence. The merged source uses responsive image delivery with WebP negotiation, retains original artwork, and includes a project enquiry form on `/contact`. The XML sitemap contains only `/`, `/contact`, `/privacy`, `/terms`; the separate `/llms.txt` discovery resource is not an HTML canonical page. Verify production before marking deployment complete.

## Apex Desk – deskoverlay development

Floating, closed-by-default, bottom-right chat overlay on the standalone homepage and shared secondary layout. Same-origin script and CSS; deterministic starter retrieval from approved company capability and venture data; no paid API or chat persistence. Contact links lead to the existing visitor-sent email form. V1.2 full 260-entry draft archive integration and entry validation remain pending. Build, browser, accessibility and retrieval acceptance not yet verified. No production release or merge authorized by this change.

### Apex Desk browser retrieval update
260 draft Q&A entries integrated into a lazy-loaded public answer bank, with 193 alternative phrasings extracted from the Markdown source. Browser-side matching replaces the removed internal endpoint; no visitor questions are sent to a server. General capability overview and commercial handover have explicit routing. Mobile panel is more compact. Entry-by-entry validation, remaining variant reconciliation, build and rendered acceptance remain open. Preview only; no production merge.

### Apex Desk consolidated preview corrections – 30 November 2026

Current `deskoverlay` source: 260 bank entries, 498 separately indexed question patterns; all 498 retrieve their expected entry in isolated code-level testing. Exact service answers precede commercial fallback; direct email, WhatsApp and location responses and six approved project links added. Local-only retrieval with optional visitor-approved sessionStorage transfer of questions into the editable enquiry form; privacy notice updated. No automatic submission or paid API. Visual settings: logo orange #C88760 for functional fills, dark foreground for contrast, original brown editorial labels retained for legibility, Oxanium wordmark, 20% glass opacity and 4px blur, centered plus/minus, brief animated response indicator. Homepage CTA and contact form CTA aligned; redundant homepage footer email removed, Contact email retained. Full lint, TypeScript, browser/mobile keyboard and enquiry transfer acceptance, bank factual review and production release remain separate evidence tasks. Preview only; do not merge without review.

## 30 November 2026 – Apex Desk production and content consistency follow-up

PR #25 merged at `05d1188f192d25c00c18c3689930f6daf8a211e6`; authorized GitHub Actions run `46438475468` succeeded; Vercel production `dpl_4h5RUT7TxU3G5RmMsJE3nwNwUAke` READY with apexinnovate.ae and www.apexinnovate.ae assigned. User approved the final preview. Approved visual settings supersede earlier iterations: corporate CTAs #7F5F4A with white text; Desk #C88760 with white control symbols (contrast 2.96:1, slightly below 3:1 non-text benchmark), dark visitor-message text, 25% glass opacity and 4px blur, 36px mobile visible launcher with 44px touch target. Production rendered acceptance remains distinct from deployment metadata. Prior preview lab mobile LCP 3.2s, desktop 0.768s; not a controlled comparison with production. Independent lint and mobile keyboard/transfer checks remain open.

On `content-consistency`, the commercial-intent regex was corrected; 260 answers and 498 indexed question patterns retained; all 498 route to expected entries in isolated tests. 54 answer entries have links. Master answer paragraphs match the public bank. Six capability pillars contain 40 listed services; homepage, OfferCatalog and llms.txt derive from shared data. British English standardised in revised public copy; official licence activity names, technical identifiers and brand names preserved. Terms repetition reduced; Privacy Notice and enquiry CTA clarify local email preparation and visitor-controlled question transfer. The selected-projects introduction is locked verbatim: “A selection of digital platforms and products developed through our multidisciplinary capabilities.” These are selected ongoing projects, not a definition or limit of commercial capabilities. No design changes, new paid API or production deployment in this content branch. Legal sufficiency, actual data practices and operational verification of service claims remain separate. Preview build and rendered review required before release.


## SEO and discovery source reconciliation – 30 November 2026

On `content-consistency`, Organization description now matches homepage search metadata; logo URL, both published regional contact channels and WebSite language included. The generated llms.txt states Ajman registration and preserves the approved selected-projects introduction. Review-only route remains noindex and no longer emits homepage canonical. Sitemap and robots source unchanged: four canonical pages, crawler access and canonical sitemap reference. Founder remains discreet in Terms; explicit Desk queries point there. Visitor-sent email form restored; Resend activation and analytics deferred. Existing IdeaVent destination is ideavent.ai in current shared data and November handoff; older project contract specifies ideavent.ae. Neither endpoint independently verified in this check; retain current destination until reconciled. Public HTTP retrieval unavailable; build, rendered metadata, live Search Console and production release not verified. No additional paid service activated.


## Final preview decisions
Corporate accents use #C88760 with white CTA text, per owner direction; white-on-orange contrast is approximately 2.96:1 and does not meet WCAG AA normal-text contrast. Mobile contact directory uses compact aligned rows. Legal title: Terms & Conditions; founder remains in company information and explicit Desk responses only. Direct email endpoint disabled pending approval; visitor email preparation remains active. Analytics and full Arabic localisation deferred. All 498 indexed Desk patterns passed isolated retrieval regression; rendered mobile and desktop acceptance and external project destinations remain to be verified. No production merge yet.

# Apex Innovate – Continuity guide

Apex Innovate FZE LLC is a UAE-based artificial intelligence, innovation, software development and creative technology company focused on business collaboration and digital solutions. The public positioning puts client services first and selected projects second. Preserve the approved light editorial design, original copper hero and three original venture banners, lowercase Oxanium brand, and both WhatsApp contact channels. The main public email is connect@apexinnovate.ae, displayed on the Contact page alongside WhatsApp. The project enquiry form prepares an email for the visitor to send. The selected projects are RoboMarket (https://robomarket.ae), IdeaVent (https://ideavent.ai), and Visual Framework (https://visual-framework-system.vercel.app).

## Approved source map

- Homepage: `src/app/astra-reviewed/route.ts`, served at / via the main route. Homepage motion: `src/motion/apex-motion.ts` → `public/apex-motion.js` (`npm run build:motion`).
- Ask Apex question window: `public/apex-desk.js`, `public/apex-desk.css`, answer library `public/apex-desk-bank.js`; canonical answer text in `docs/apex-desk-master-qa.md`.
- Contact, Privacy and Terms: `src/app/(main)/`; shared layout components in `src/components/layout/`.
- Company and venture copy: `src/data/config.ts`, `src/data/ventures.ts`.
- SEO and structured data: `src/lib/seo.ts`, `src/app/layout.tsx`, sitemap, robots and proxy.
- Original artwork: `source-assets/astra-preview.html` and media route. Preserve artwork bytes.
- Approved brand: lowercase Oxanium code mark and wordmark, original light editorial design.
- Production release: authorized GitHub Actions workflow `.github/workflows/deploy-production.yml`, or a Vercel API production deployment of `main` with the owner's authorization, to the existing RoboMarket team Apex project. Preview deployments are not production releases. Workflow for changes: branch from `main`, Vercel preview, owner review, merge, production deploy, verify, record in the register.

Current task status and verification evidence: [acceptance register](apex-acceptance-checklist.md). Historical engineering and evidence records are retained in the Git revision `0745f45d6f6979c79511fb6677d60f983396451a` of these documents. Historical observations describe their respective dates, not current operating conditions.

## Approved corporate content – updated 2 December 2026

Company first, client services next, selected projects as supporting work. Public wording is "Services" (not "Capabilities"). Six public pillars: Artificial Intelligence & Automation; Innovation & Strategic Consultancy; Software & Product Development; Creative Technology & Digital Experiences; Digital Commerce; Marketing & Brand Communication. Approach: Discover, Define, Develop, Evolve. The footer links to About, Privacy and Terms; company registration and founder details remain in the Terms company section. Keep public copy free of licensing history; the eight current licensed activities are recorded in Terms. Do not infer registered capital from the proposed correction; the official records omit the amount. Formal training is not advertised. The 1–2 December 2026 owner-approved refresh (motion layer, Ask Apex, Services layout, #9C5A35 accent) is the current approved design; preserve it. Rejected by the owner and not to be reintroduced without a new request: real-time 3D stages (sculpture, summit, pyramid), a "Company facts" procurement block and downloadable capability statement.

## Corporate discovery

Corporate search metadata and Organization, Service, OfferCatalog and ContactPoint data are defined in `src/lib/seo.ts`. The public `/llms.txt` route derives its content from `src/data/config.ts` and `src/data/ventures.ts`. Keep these sources synchronized and distinguish selected projects from commercial services. Current production release evidence is maintained in the acceptance register.

## Current approved application and release – 2 December 2026

Production application commit `15d98787d555857d17e5dee02549c6b7b9376046` on `main`; Vercel production deployment `dpl_AJPy72zFDyrAGReFkEUseUzb7h84` READY with `apexinnovate.ae` and `www.apexinnovate.ae` assigned. Created through the Vercel API with the owner's authorisation; the GitHub Actions "Deploy production" workflow remains an authorised release path. Release-by-release evidence for 1–2 December 2026 (motion layer, Ask Apex, Services restructure, footer CTA and button colour fix, launcher overlap fix) is in the [acceptance register](apex-acceptance-checklist.md). Documentation commits after this application SHA do not imply a new production deployment.

- Company-first positioning; headline "Ideas with forward intent." Six service pillars, 40 services, Discover/Define/Develop/Evolve approach. Selected projects support rather than limit client services.
- Wording: "Services" (nav, "Our services" heading, "Explore our services" hero link, enquiry form "Select a service", `/llms.txt` "## Services", OfferCatalog "Apex Innovate services"). The `#capabilities` anchor and `capabilities` data/variable names are retained so existing links keep working.
- Homepage layout: hero with primary "Discuss your project" button (to /contact) and services link; tender-style service rows (number, title and summary | complete service list in two columns, one on phones); numbered 01–04 approach timeline; collaboration; selected projects; closing CTA.
- Colour: buttons, visitor chat bubbles, labels and kickers use #9C5A35 (white 5.35:1, paper 5.03:1, AA), hover #7F4828, on the homepage, Contact/Privacy/Terms and Ask Apex. The brand mark keeps #C88760.
- Motion (`src/motion/apex-motion.ts`, bundled to `public/apex-motion.js` by `npm run build:motion`, which runs before `dev` and `build`): WebGL2 light pass over the original hero photograph (artwork bytes unchanged, `<img>` fallback), GSAP masked headline and section reveals, Lenis smooth scrolling (Ask Apex excluded). Reduced-motion users get the static page. The closing CTA (headline, note, button) is never hidden by reveals. No three.js; 3D explorations were removed at the owner's request.
- Ask Apex (formerly "Apex Desk"; files `public/apex-desk.js`, `public/apex-desk.css`, `public/apex-desk-bank.js`, element id `apex-desk`): local browser retrieval, 260 answers and 498 indexed patterns; question text never leaves the page. Solid paper panel, subtitle "Quick answers about our services", single × close, four suggested questions, "Prefer a person? WhatsApp · Email" line, optional visitor-controlled sessionStorage transfer to the editable enquiry. Phones: full-width bottom sheet over a scrim; 48px launcher that tucks away while scrolling down and returns on pause, scroll up, page end, focus or while open. Desktop: "Ask Apex" pill. Footers have bottom padding so the last line stays clear of the launcher. No automatic message sending or chat server persistence.
- Footer navigation: About (homepage company section), Privacy, Terms. Copyright follows navigation. Legal registration details and discreet founder information remain in Terms & Conditions.
- Contact: connect@apexinnovate.ae and existing UAE/Lebanon WhatsApp links. Enquiry prepares visitor-sent email; no automatic submission. Resend endpoint disabled pending explicit activation; no paid API added.
- Four canonical pages: https://apexinnovate.ae/, /contact, /privacy, /terms. About is an anchor. Sitemap at /sitemap.xml; robots allows crawling and references sitemap. /llms.txt is generated from shared data. Organization, Service, OfferCatalog and ContactPoint maintained in src/lib/seo.ts.
- Selected project destinations in current source: https://robomarket.ae, https://ideavent.ai, https://visual-framework-system.vercel.app. Earlier IdeaVent contract specifies ideavent.ae; external destination reconciliation remains open. Do not silently change.
- Open: real-device check of motion performance; proof content for "Collaboration across industries" (sectors, client results) awaits owner facts; independent accessibility audit, external links, mailbox delivery, search recrawl and legal sufficiency remain separate checks. Analytics and full Arabic localisation deferred.
- Known build behaviour: a Vercel build can fail transiently in `next/font` while fetching Google Fonts ("Cannot read properties of null"); rebuilding the same commit succeeds.

Historical iteration records are preserved in revision `aed76a6` (and earlier, `32921a6234a6c9fabe845e31c34474e6e11ccf1a`) of this document. Do not reopen superseded preview decisions.

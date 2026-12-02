# Apex Innovate FZE LLC

Apex Innovate FZE LLC is a UAE-based artificial intelligence, innovation, software development and creative technology company focused on business collaboration and digital solutions. The public positioning puts client services first and selected projects second. Preserve the approved light editorial design, original copper hero and three original venture banners, lowercase Oxanium brand, and both WhatsApp contact channels. The main public email is connect@apexinnovate.ae, displayed on the Contact page alongside WhatsApp. The project enquiry form prepares an email for the visitor to send. The selected projects are RoboMarket (https://robomarket.ae), IdeaVent (https://ideavent.ai), and Visual Framework (https://visual-framework-system.vercel.app).

Official website: https://apexinnovate.ae/

## Website

Next.js corporate site with four canonical pages: Home, Contact, Privacy and Terms. Company, service and approach copy is defined in `src/data/config.ts`; venture descriptions and URLs in `src/data/ventures.ts`; metadata and structured data are shared through `src/lib/seo.ts`. The homepage is rendered by `src/app/astra-reviewed/route.ts`.

Development: `npm ci`, `npm run dev` or `npm run build` (both rebuild `public/apex-motion.js` first).

Current release and acceptance evidence: [acceptance register](docs/apex-acceptance-checklist.md). Contributor continuity: [AGENTS.md](AGENTS.md).

## Corporate discovery

Corporate search metadata and Organization, Service, OfferCatalog and ContactPoint data are defined in `src/lib/seo.ts`. The public `/llms.txt` route derives its content from `src/data/config.ts` and `src/data/ventures.ts`. Keep these sources synchronized and distinguish selected projects from commercial services. Current production release evidence is maintained in the acceptance register.

## Current approved application and release – 2 December 2026

Production application commit `1d1e053b81e474fa25a7c968864122b289e5d2c4` on `main`; Vercel production deployment `dpl_6kDJ8RCnY9oPeUNHssBzq9LXsrd6` READY with `apexinnovate.ae` and `www.apexinnovate.ae` assigned. Created through the Vercel API with the owner's authorisation; the GitHub Actions "Deploy production" workflow remains an authorised release path. Release-by-release evidence for 1–2 December 2026 (motion layer, Ask Apex, Services restructure, footer CTA and button colour fix, launcher overlap fix, commercial availability wording, founding-team experience section) is in the [acceptance register](docs/apex-acceptance-checklist.md). Documentation commits after this application SHA do not imply a new production deployment.

- Company-first positioning; headline "Ideas with forward intent." Six service pillars, 40 services, Discover/Define/Develop/Evolve approach. Selected projects support rather than limit client services.
- Wording: "Services" (nav, "Our services" heading, "Explore our services" hero link, enquiry form "Select a service", `/llms.txt` "## Services", OfferCatalog "Apex Innovate services"). The `#capabilities` anchor and `capabilities` data/variable names are retained so existing links keep working.
- Commercial wording (shared `companyPositioning` data): hero subtitle "AI, software, consultancy and creative technology for businesses and organisations."; About states consultancy, development and creative production services; collaboration heading "Your partner in project delivery." with independent commissions and specialist partner delivery; closing note "Connect with us for project commissions, consultancy, proposals and partnerships." No unverified client types (e.g. government) are claimed.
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

See [AI handoff](docs/AI_HANDOFF.md) and [acceptance register](docs/apex-acceptance-checklist.md) for continuity.

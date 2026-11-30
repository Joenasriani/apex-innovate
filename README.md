# Apex Innovate FZE LLC

Apex Innovate FZE LLC is a UAE-based artificial intelligence, innovation, software development and creative technology company focused on business collaboration and digital solutions. The public positioning approved on 30 November 2026 puts client capabilities first and selected projects second. Preserve the approved light editorial design, original copper hero and three original venture banners, lowercase Oxanium brand, and both WhatsApp contact channels. The main public email is connect@apexinnovate.ae, displayed on the Contact page alongside WhatsApp. In the merged PR #24 source, the project enquiry form prepares an email for the visitor to send. The selected projects are RoboMarket (https://robomarket.ae), IdeaVent (https://ideavent.ai), and Visual Framework (https://visual-framework-system.vercel.app).

Official website: https://apexinnovate.ae/

## Website

Next.js corporate site with four canonical pages: Home, Contact, Privacy and Terms. Venture descriptions and URLs are defined in `src/data/ventures.ts`; metadata and structured data are shared through `src/lib/seo.ts`.

Development: `npm ci`, `npm run build`.

Current release and acceptance evidence: [acceptance register](docs/apex-acceptance-checklist.md). Contributor continuity: [AGENTS.md](AGENTS.md).

## Corporate discovery

Corporate search metadata and Organization, Service, OfferCatalog and ContactPoint data are defined in `src/lib/seo.ts`. The public `/llms.txt` route derives its content from `src/data/config.ts` and `src/data/ventures.ts`. Keep these sources synchronized and distinguish selected projects from commercial capabilities. Current production release evidence is maintained in the acceptance register.

## Current release continuity

PR #24 merged into `main` on 30 November 2026. Latest verified production remains PR #23 until the authorized workflow publishes the new application. See the acceptance register for exact SHAs and evidence. The merged source uses responsive image delivery with WebP negotiation, retains original artwork, and includes a project enquiry form on `/contact`. The XML sitemap contains only `/`, `/contact`, `/privacy`, `/terms`; the separate `/llms.txt` discovery resource is not an HTML canonical page. Verify production before marking deployment complete.

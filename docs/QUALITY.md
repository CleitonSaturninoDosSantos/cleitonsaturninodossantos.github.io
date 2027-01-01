# Quality, architecture and release checks

**Site:** [cleitonsaturninodossantos.github.io](https://cleitonsaturninodossantos.github.io/)  
**Status:** static portfolio hosted by GitHub Pages.

## Architecture

- Root page: index.html, with bilingual project case studies and local interactive simulations.
- Marketing pages: marketing/index.html and marketing/solucoes/index.html (Portuguese), marketing/en/index.html and marketing/en/solutions/index.html (English).
- Client-side behavior: plain HTML, CSS and JavaScript; no build step or application backend.
- Public repository discovery: the home page optionally reads the public GitHub repositories API over HTTPS. The page retains its direct GitHub link when the API is unavailable.
- Test harness: test.cjs validates application logic with mocked data; check.py runs browser checks with Playwright.

The Portuguese base HTML includes the career story and five direct repository links, including fragment destinations. The interactive layer replaces the directory only after successful initialization. With scripting disabled, desktop and mobile navigation stay accessible, the commercial pages display a fixed example rather than editable controls, and direct contact remains usable. The English interactive portfolio still uses the query parameter; an English summary is available in the fallback.

The interactive case studies use synthetic data. They do not provision AWS resources, submit job applications, send WhatsApp messages or connect to private CRM records.

## Visual assets and rendering

[Layout](../assets/site.css) and [image treatments](../assets/azul.css) sit below the shared [visual layer](../assets/studio.css). Marketing uses a light hero with CSS reliefs and inline SVG icons. The portfolio uses a portrait and an animated track. The Cases gallery uses photographs as illustrations. The case examples contain no customer records.

[The atmosphere renderer](../assets/atmosphere.js) draws a transparent layer at a capped resolution. The image, type and controls stay at browser resolution.

- WebGL uses moving noise fields for rolling mist and droplets. The initial budget is 215,000 pixels at up to 30 updates per second. The renderer lowers the budget on slow frames.
- If a WebGL context is unavailable, the Canvas 2D path draws a precomputed spray texture and moving droplets at up to 24 updates per second. Both rates are scheduling targets.
- CSS supplies a lightweight alternative when data saving is enabled, neither context works or the WebGL context is lost.
- The frame loop stops when the page is hidden, the visitor pauses motion or the system requests reduced motion. The SVG loops also pause outside the viewport.

## Page transitions

[Motion styles](../assets/motion.css) reuse the CS vector embedded on each page. The 3.1 s home opening brings in two strokes from opposite directions. They pivot into the ends of the C and S, and the signature settles next to the portrait. The script uses the animation clock for the bilingual caption and measures the destination before the last movement. The entry sequence can be skipped with Escape.

Navigation between the portfolio, marketing pages, case studies and service guides uses a 2.4 s monogram animation. The line is a decorative animation, independent of download time.

[Motion behavior](../assets/motion.js) uses the browser's page reveal event to blend the outgoing page into the incoming one. When that API is unavailable, the incoming page can still play the animation for same-origin referrals. The links remain ordinary anchors. No click interception, network request for the logo, navigation timer or scroll lock is needed.

- A fragment link goes straight to its destination, including direct project URLs. Back and forward navigation skip the intro.
- Keyboard, pointer, wheel and touch input dismiss the screen. It is hidden from assistive technology.
- The pause button on every page applies to the tab via session storage when available. System reduced motion takes precedence.
- To verify manually, open the home page, follow **Marketing**, choose **EN** and use the CS mark to return. Repeat after pausing and with reduced motion. Open a project link directly and verify the selected case.

## 1.2.0 · 2027-01-01

The [portfolio](../index.html) links to projects and to the [marketing simulator](../marketing/index.html). [Cases in Portuguese](../cases/index.html) and [in English](../cases/en/index.html) link to the corresponding proposal topics. The original marketing anchors remain valid. Both catalogs and the twelve guides share the new navigation. Regenerate the guides with `python scripts/build_services.py` after editing a catalog.

The [gallery script](../assets/studio.js) uses hash navigation and keyboard selection. Without JavaScript, all stories are readable. Confirm that Back, Forward, the language switch, and the direct link to a story's details restore the right client.

The in-page `dataLayer` queues event names for project and case selections, simulator visits, valid simulations, proposal links and outbound WhatsApp actions. Only explicit actions on a page are counted. The queue has no external collector, does not persist across navigations, and does not record calculator fields or message text. A click cannot establish a sent message or a sale.

## Quality gates

| Gate | What it checks | What it does not prove |
| --- | --- | --- |
| Node tests | Routes, language switching, case selection, simulated decisions, recovery behavior and API fallback. | Real external integrations or production data correctness. |
| Playwright | Script-disabled checks at 320 and 1366 px; full flows at 360 and 1366 px, CS stroke positions, caption changes, hero alignment, dismissal and cleanup, keyboard navigation, language paths, interactive cases, pause and reduced-motion behavior, marketing calculator and WhatsApp-link construction. | Full cross-browser coverage or a formal WCAG conformance audit. |
| Responsive cover | Six additional viewports from 320 to 1920 px on all three pages, lighting, title placement, menu, pointer response, renderer selection and a frame comparison with WebGL disabled. | Device-specific frame rates, mobile hardware behavior or visual parity across GPUs. |
| Case studies | Six widths, links, language selection, history, keyboard, no-script fallback and proposal topics. | Delivery of a WhatsApp message. |
| Documentation check | Local Markdown links, balanced fenced code blocks and common credential patterns. | A complete secret-history scan or validation of external links. |
| GitHub Pages deployment | Static-site build and publication. | Application uptime guarantees or backend availability. |

## Accessibility

The interface includes visible keyboard focus styling and reduced-motion handling. The browser test checks the motion control, reduced-motion preference and horizontal overflow at the tested viewport sizes.

A complete WCAG 2.2 AA review is still pending. Before making a conformance claim, perform manual keyboard and screen-reader testing, contrast measurements, 200% zoom checks, form-label review and automated scanning with an accessibility tool such as axe.

## SEO

The site publishes a canonical URL, language alternates, Open Graph and Twitter metadata, Person structured data, robots.txt and sitemap.xml. The English home experience is selected with the lang query parameter; the marketing pages have separate Portuguese and English paths.

No search-ranking, indexing or Core Web Vitals result is claimed here. Lighthouse/PageSpeed measurements and Search Console verification remain future checks. Portfolio and real estate previews use separate self-hosted images.

## Security and privacy

- No application secrets or private user data are required to build or test the site.
- The optional GitHub API request reads public repository metadata only.
- Workflow permissions are read-only and checkout credentials are not persisted.
- Demonstrations use synthetic data; no candidate records, lead records or customer documents are stored in this repository.

## Local validation

Requirements: Node.js 20+, Python 3.10+, and a Chromium browser.

~~~bash
node test.cjs
python3 scripts/check_docs.py
python3 -m venv .venv
.venv/bin/pip install playwright==1.51.0
.venv/bin/playwright install chromium
.venv/bin/python check.py
~~~

On Windows, use the equivalent virtual-environment paths and activate the environment before running Playwright.

## Reverting the visual change

Revert the squash commit through a reviewed pull request. Restore the HTML, shared assets and browser tests together. After the Pages workflow finishes, verify both languages, the project anchors and the calculator. If rolling back to 961c3e3, the original case summaries remain at `/marketing/#clientes`.

## Release checklist

- [ ] Node and documentation checks pass.
- [ ] Playwright checks pass at the committed viewport sizes.
- [ ] Portuguese and English links resolve.
- [ ] Marketing calculator and WhatsApp link behavior are verified.
- [ ] No private data, access tokens or environment files are committed.
- [ ] GitHub Pages build and deployment succeed.
- [ ] Accessibility and performance gaps are not described as completed audits.

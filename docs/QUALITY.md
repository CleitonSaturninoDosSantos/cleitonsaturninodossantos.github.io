# Quality, architecture and release checks

**Site:** [cleitonsaturninodossantos.github.io](https://cleitonsaturninodossantos.github.io/)  
**Status:** static portfolio hosted by GitHub Pages.

## Architecture

- Root page: index.html, with bilingual project case studies and local interactive simulations.
- Marketing pages: marketing/index.html (Portuguese) and marketing/en/index.html (English).
- Client-side behavior: plain HTML, CSS and JavaScript; no build step or application backend.
- Public repository discovery: the home page optionally reads the public GitHub repositories API over HTTPS. The page retains its direct GitHub link when the API is unavailable.
- Test harness: test.cjs validates application logic with mocked data; check.py runs browser checks with Playwright.

The interactive case studies use synthetic data. They do not provision AWS resources, submit job applications, send WhatsApp messages or connect to private CRM records.

## Page transitions

[Motion styles](../assets/motion.css) reuse the CS vector embedded on each page. The 3.4 s home opening brings in two strokes from opposite directions. They pivot into the upper end of the C and lower end of the S. A short light trail marks the appearance of the full vector, which aligns with the real hero before the background fades. The bilingual caption resolves into Cleiton Saturnino. The script uses the animation clock for the caption and measures the hero once for the final position.

Navigation between the portfolio and either marketing page uses a shorter, 820 ms dark screen. The line is a decorative animation, independent of download time.

[Motion behavior](../assets/motion.js) uses the browser's page reveal event to blend the outgoing page into the incoming one. When that API is unavailable, the incoming page can still play the animation for same-origin referrals. The links remain ordinary anchors. No click interception, network request for the logo, navigation timer or scroll lock is needed.

- A fragment link goes straight to its destination, including direct project URLs. Back and forward navigation skip the intro.
- Keyboard, pointer, wheel and touch input dismiss the screen. It is hidden from assistive technology.
- The pause button on the home page applies to the tab via session storage when available. System reduced motion takes precedence.
- To verify manually, open the home page, follow **Serviços**, choose **EN** and use the CS mark to return. Repeat after pausing and with reduced motion. Open a project link directly and verify the selected case.

## Quality gates

| Gate | What it checks | What it does not prove |
| --- | --- | --- |
| Node tests | Routes, language switching, case selection, simulated decisions, recovery behavior and API fallback. | Real external integrations or production data correctness. |
| Playwright | 360 px and 1366 px viewports, CS stroke positions, caption changes, hero alignment, dismissal and cleanup, keyboard navigation, language paths, interactive cases, pause and reduced-motion behavior, marketing calculator and WhatsApp-link construction. | Full cross-browser coverage or a formal WCAG conformance audit. |
| Documentation check | Local Markdown links, balanced fenced code blocks and common credential patterns. | A complete secret-history scan or validation of external links. |
| GitHub Pages deployment | Static-site build and publication. | Application uptime guarantees or backend availability. |

## Accessibility

The interface includes visible keyboard focus styling and reduced-motion handling. The browser test checks the motion control, reduced-motion preference and horizontal overflow at the tested viewport sizes.

A complete WCAG 2.2 AA review is still pending. Before making a conformance claim, perform manual keyboard and screen-reader testing, contrast measurements, 200% zoom checks, form-label review and automated scanning with an accessibility tool such as axe.

## SEO

The site publishes a canonical URL, language alternates, Open Graph and Twitter metadata, Person structured data, robots.txt and sitemap.xml. The English home experience is selected with the lang query parameter; the marketing pages have separate Portuguese and English paths.

No search-ranking, indexing or Core Web Vitals result is claimed here. Lighthouse/PageSpeed measurements and Search Console verification remain future checks. No social preview image is configured in this iteration.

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

## Release checklist

- [ ] Node and documentation checks pass.
- [ ] Playwright checks pass at the committed viewport sizes.
- [ ] Portuguese and English links resolve.
- [ ] Marketing calculator and WhatsApp link behavior are verified.
- [ ] No private data, access tokens or environment files are committed.
- [ ] GitHub Pages build and deployment succeed.
- [ ] Accessibility and performance gaps are not described as completed audits.

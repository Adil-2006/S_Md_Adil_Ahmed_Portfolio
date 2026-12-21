# S MD Adil Ahmed — Portfolio

A fast, static portfolio for an AI/ML-focused computer science engineer working across machine learning, Python backend systems, and full-stack applications.

**Live site:** [adil-ahmed-portfolio-iota.vercel.app](https://adil-ahmed-portfolio-iota.vercel.app)

**Stack:** semantic HTML, CSS, vanilla ES modules, Node.js build/test scripts. The site has no runtime or package dependencies.

## Run locally

```bash
npm test
npm run build
npm run dev
```

Open [http://localhost:4173](http://localhost:4173). The dev server serves the generated `dist/` folder.

## Project data and factual scope

- `site/data/projects.json` is the project catalogue used by the search and category filters.
- Each public repository link points to a repository in the `Adil-2006` account.
- Case studies separate repository-verified implementation details from résumé-attributed personal contributions.
- Bio-Track details come from the supplied résumé; no public Bio-Track repository was found in the account repository list.
- The NEXUS-ISP repository lists a hosted demo, but its hostname did not resolve during this audit. No live-demo link is currently published.
- MindShield's current branch is described from its code. The current source scan did not confirm the Google Cloud NLP or Firebase integrations named in its README, so they are not claimed here.
- The current PatentVision repository defaults to SQLite and supports PostgreSQL; the earlier MySQL wording was removed after confirming the current repository configuration.
- LinkedIn profile URL was not provided and is intentionally omitted.

See [`docs/project-inventory.md`](docs/project-inventory.md) for the source audit and remaining confirmations.

## Résumé

- Editable source: [`site/resume/resume.html`](site/resume/resume.html)
- Downloadable PDF: [`site/resume/resume.pdf`](site/resume/resume.pdf)
- Preview and download are available from the portfolio.
- Regenerate the PDF with `npm run resume:pdf` (requires Google Chrome or Chromium).

The PDF is a one-page, selectable-text document. The HTML source uses print-specific styling and keeps content in a linear ATS-friendly order.

## Contact form setup

The form is intentionally disabled until a real submission endpoint is configured. It does not show success without a successful server response.

1. Create a Formspree form for the email address that should receive messages.
2. Copy the public endpoint URL (for example `https://formspree.io/f/your-form-id`).
3. Add it as `CONTACT_FORM_ENDPOINT` in a local `.env`, or set the repository Actions variable with that name.
4. Rebuild and verify a real submission.

The endpoint is a public form identifier, not a secret. Do not put a private API token in browser-delivered configuration. Client-side validation, a honeypot, a request timeout, and visible success/error states are implemented.

## Deploy with GitHub Pages

The `Deploy portfolio` workflow builds the static site and deploys `dist/` on pushes to `main`. Enable **Settings → Pages → Build and deployment → GitHub Actions** once in the repository. Add the optional `CONTACT_FORM_ENDPOINT` Actions variable only after the form has been set up.

The configured canonical URL and sitemap assume the default GitHub Pages URL:

`https://adil-2006.github.io/adil-ahmed-portfolio/`

The URL is not considered deployed until the Pages workflow succeeds and the published site is checked. A custom domain requires updating canonical metadata, sitemap, and social links.

## GitHub profile README

The separate [`Adil-2006/Adil-2006`](https://github.com/Adil-2006/Adil-2006) repository contains the matching GitHub profile README. It links back to this portfolio source until the Pages deployment is confirmed.

## Accessibility and performance

- Semantic headings, skip links, labels, accessible names, live status messages, and visible keyboard focus.
- Keyboard-accessible navigation, category filters, résumé dialog, and `/` search shortcut.
- Theme preference is stored locally when storage is available.
- Reduced-motion preferences are respected.
- Images are local, appropriately sized, and lazy-loaded where possible.
- No analytics or third-party page scripts are included.

## Validation

Run `npm test` and `npm run build`. The committed validation report records automated, browser, résumé, and deployment checks separately, including anything that could not be tested without credentials.

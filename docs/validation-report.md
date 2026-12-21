# Validation report

## Passed

- `npm run check`: all 7 Node tests passed; the static production build completed.
- `git diff --check`: no whitespace errors.
- Browser review (previous QA): desktop, tablet, and mobile layouts; six case-study pages; mobile navigation; category filters and search; persistent theme toggle; résumé preview; no horizontal overflow at tested widths.
- Local smoke test: homepage returned HTTP 200; résumé returned HTTP 200 with `application/pdf`; sitemap was served.
- Résumé artifact: one-page PDF with selectable text, generated from the editable HTML source.
- Local project assets referenced by the homepage were checked; no missing root-relative assets were found.
- Manual credential-pattern search found no embedded keys, tokens, or passwords in source files.
- The contact form remains disabled unless an endpoint is configured; it does not report a successful submission in the unconfigured state.

## Failed

- None in the final checks.

## Untested or requiring setup

- A real contact submission requires a configured Formspree endpoint; no submission was attempted.
- GitHub Pages deployment and the public canonical URL have not been verified.
- External README statistics widgets were not tested for uptime or rate limits.
- No automated screen-reader audit or complete WCAG 2.2 AA audit was run.
- Live links for NEXUS-ISP and PatentVision-AI are omitted because no working deployment was verified.
- Code-scanning/CodeQL and a dedicated pre-commit secret-scanning service were unavailable in this environment.

## Verification commands

```bash
npm run check
git diff --check
```

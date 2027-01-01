# Flatout Flooring website

Plain HTML, CSS and vanilla JavaScript. GitHub Pages publishes `main` → `/docs`.
There is no CMS, content-fetching API, build step, or self-hosted backend. FormSubmit
handles estimate requests separately. All customer-facing copy is in HTML.

## Local development

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open http://127.0.0.1:8000. Edit HTML, refresh, and review before committing.

## Where to edit

| File                   | Content                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| `docs/index.html`      | Homepage copy, service cards, gallery covers, process, service area and all five reviews |
| `docs/service-*.html`  | Individual service articles, metadata, FAQs and related gallery links                    |
| `docs/gallery-*.html`  | Each category’s complete photo grid and category navigation                              |
| `docs/gallery.html`    | Default gallery entry, kept identical to `gallery-lvp-lvt.html`                          |
| `docs/service.html`    | Service index and compatibility entry point for old query-string URLs                    |
| `docs/assets/gallery/` | Public project images                                                                    |
| `docs/js/app.js`       | Menu, homepage category filtering, photo viewer and legacy URL routing                   |
| `docs/js/reviews.js`   | Rotation of review figures already present in homepage HTML                              |
| `docs/js/estimate.js`  | Estimate dialog behavior, validation and FormSubmit delivery                             |
| `docs/styles.css`      | Base styles and responsive layouts                                                       |
| `docs/luxury.css`      | Active black/gold theme, loaded last                                                     |
| `docs/estimate.css`    | Estimate form styles                                                                     |

All pages contain their own header, footer, and estimate dialog. When updating shared
contact details or form fields, update every HTML page. The footer copyright is fixed
at © 2020 by owner request. Use ordinary relative links so the site works both under
the GitHub Pages repository path and at a future custom domain.

## Updating photos and reviews

To add a gallery photo, copy a `button.gallery-card` block in the appropriate category
HTML file. Update the image `src`, descriptive `alt`, and button `aria-label`. Keep
`loading="lazy"` and `decoding="async"`. The viewer reads these images directly and
automatically includes new photos in previous/next navigation. Refresh the hidden
`gallery-status` text for screen-reader users. Mirror LVP/LVT edits in `gallery.html`.

Homepage category covers and service images are independent: edit their image tags
in `index.html`. Adjust `object-position` to control cropping without editing the image.
The hero image is the background on `.hero-photo`; keep its `aria-label` accurate.

Reviews are `figure.review-slide` blocks in `index.html`. Edit the blockquote and
attribution there. Only the first slide starts without `hidden`; JavaScript handles
rotation, Pause/Play, arrows, and reduced-motion preferences. Update slide aria-label counts
when adding or removing reviews.

## Service pages and SEO

Each service has its own HTML URL, title, meta description, headings, article and FAQs.
Homepage service photos and titles link directly to those pages. Content is available
without JavaScript. Old `service.html?service=...` and `gallery.html?category=...` links
are supported by a small allowlisted redirect in `app.js`.

Service pages use a short visible overview, highlights, real project photos, and native
`details`/`summary` disclosures. Supporting article text and FAQs remain in the HTML and
are accessible without JavaScript. Edit the visible summary and expandable details in
the same service HTML file. The shared footer is unchanged.

Pages retain `noindex,nofollow` during development. Remove that directive when the owner
approves search indexing; configure canonical URLs, sitemap, domain and HTTPS for launch.
Static HTML improves accessibility to crawlers but does not guarantee search rankings.

## Estimate delivery

The public recipient is the `data-recipient` attribute on `.estimate-modal` in every HTML
page. It currently points to damian@savagedevgroup.com. Update all copies at handoff.
FormSubmit may require recipient activation; confirm inbox receipt with a real approved
test before launch. An accepted submission is not proof of inbox delivery.

No email credentials or OAuth secrets belong in browser code. The form keeps validation,
honeypot, timeout, duplicate-submit protection and success/error handling in JavaScript.

## Maintenance and deployment

Use two-space indentation and the repository Prettier configuration. Add comments for
non-obvious behavior. Update asset query hashes in every HTML page after editing shared
CSS or JavaScript so deployed browsers retrieve the current version.

Before pushing: check formatting and JavaScript syntax, verify local links/images, and
exercise the menu, gallery viewer, review arrows and estimate validation on desktop and
mobile. Push to `origin/main`, then verify the GitHub Pages deployment separately.

The Turbo loader, configuration and JSON content sources have been removed. Their history
remains in Git. The external Turbo account/GitHub app authorization is separate; revoke
that connection in the account settings if it is no longer needed.

Everything under `docs/` is public. `.gitignore` excludes local originals, client notes,
credentials and `output/` review artifacts; it cannot protect already-tracked files.


## Launch preparation and audit

See `audits/2027-01-01.md` for the SEO, accessibility and responsive audit, evidence,
limitations and launch checklist. Indexing and the test recipient remain unchanged.

`python3 scripts/prepare-launch.py --base-url https://YOUR-APPROVED-DOMAIN/ --output /tmp/fof-launch`
creates a **separate** launch candidate with canonical URLs, sitemap, robots.txt,
social metadata and factual business structured data. It refuses to overwrite an existing
folder or the preview source. Review it before deploying. It does not configure DNS,
HTTPS, redirects, Search Console, or the owner's email recipient. Those remain launch tasks.
The duplicate gallery entry canonicalizes to `gallery-lvp-lvt.html` in that candidate.

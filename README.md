# Flatout Flooring website

Static HTML, CSS and vanilla JavaScript, published from `main` → `/docs` with GitHub Pages.
There is no application build step or self-hosted backend. Decap CMS with Turbo manages
Git-backed content; FormSubmit handles estimate requests separately.

- Repository: `Savage-Development-Group/Flat_Out_Flooring`
- Preview site: https://savage-development-group.github.io/Flat_Out_Flooring/
- Content editor: https://savage-development-group.github.io/Flat_Out_Flooring/admin/

## Local development

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open http://127.0.0.1:8000. Serve over HTTP instead of opening HTML files directly:
content is loaded with `fetch`. Local content edits appear after refreshing; CMS edits
are GitHub commits and require pulling the latest changes into the local checkout.

## Source map

| Location | Responsibility |
| --- | --- |
| `docs/index.html` | Homepage structure, section IDs, social links and footer |
| `docs/gallery.html` | Category filters, photo grid and load-more control |
| `docs/service.html` | Service details selected by the `service` URL parameter |
| `docs/js/app.js` | Shared branding, content loading, services, galleries, navigation and photo viewer |
| `docs/js/reviews.js` | Review rendering, arrows and visibility-aware rotation |
| `docs/js/estimate.js` | Shared estimate modal, validation and email-service request |
| `docs/styles.css` | Shared theme, page-specific refinements and responsive layouts |
| `docs/luxury.css` | Active black/gold theme and shared Palatino typography; loaded last |
| `docs/estimate.css` | Estimate dialog styles, loaded after the main stylesheet |
| `docs/content/` | Public editable content; see the field map below |
| `docs/admin/index.html` | Decap loader and connection/error states |
| `docs/admin/config.yml` | Decap collection definitions and public Turbo configuration |
| `docs/assets/gallery/` | Optimized public project images |
| `docs/js/content.js` | Unused prototype manifest; not a live content source |

All three public pages load the shared controller and contain its required navigation,
photo-viewer elements. `body[data-page]` determines page-specific rendering.
Header and footer markup is duplicated, not generated; keep all three templates
in sync when changing navigation or footer layout. The unified footer uses a fixed
© 2020 copyright line at the owner’s request.

Use relative paths for site assets and content so deployment under `/Flat_Out_Flooring/`
continues to work. CMS text is rendered with `textContent`; do not replace this with
HTML interpolation. The image helper permits supported same-origin image URLs, but is
not a substitute for reviewing uploaded files.

## Editable content and schema

| File | Important fields and relationships |
| --- | --- |
| `content/home.json` | Hero, about, process, contact copy, logo, marble, business email and phone |
| `content/services.json` | `services[]`: stable `id`, title, headline, description, features, image and category IDs |
| `content/gallery.json` | Ordered category index; each `id` selects a file in `content/galleries/` |
| `content/galleries/<id>.json` | Category title, description, independent `cover`, ordered `photos[]` |
| `content/reviews.json` | Section title/eyebrow, `showPreview`, and `reviews[]` with quote, name and optional project/source label |
| `content/estimate.json` | `recipient`: destination email for estimate submissions |

Paths in this table are relative to `docs/`. JSON cannot contain comments. Document new
fields here and add matching widgets to `admin/config.yml` whenever the schema changes.
**Despite its `.yml` extension, the admin configuration must remain JSON:** the loader
uses `response.json()`. Prettier has an explicit override to preserve this format.

Category IDs are `lvp-lvt`, `carpet-squares`, `staircases`, `tile-flooring`, `fireplaces`,
`backsplashes` and `showers`. IDs also appear in deep links and service relationships;
changing an ID requires updating all references and considering existing shared links.

The homepage and full-gallery All view show one cover per category. A selected category
on the full gallery renders 18 photos initially; Load more adds another 18. A category
cover is independent of its photos list. Include it in that list if it should also appear
in the full gallery. Photo titles are retained for accessible button labels and the enlarged
viewer, even though grid captions are hidden. `position` controls the image crop focal point.

The initial import contains 145 project photos. Keep new web images reasonably sized
(the import used WebP with a maximum dimension of 1800px), remove unnecessary metadata,
and provide useful alt text. Originals belong in ignored `originals/`, not `docs/`.
Removing a gallery record does not delete its media file, which may be used elsewhere.

Reviews currently contain three supplied testimonials with abbreviated names and no dates.
`showPreview` is false. The placeholder fallback only runs when the real list is empty and
that flag is true. Rotation pauses on hover, focus, reduced motion, and hidden tabs or
sections. Hidden slides retain layout space to avoid height jumps.

## Decap / Turbo administration

Turbo is connected to this repository on `main`, with config path `docs/admin/config.yml`.
The public Turbo site UUID is stored in that configuration; it is not a password.
The editor library version is pinned in `docs/admin/index.html`.

Allowed admin URLs include:

- `http://127.0.0.1:8000/admin/`
- `https://savage-development-group.github.io/Flat_Out_Flooring/admin/`

CMS saves create repository changes. Before developer edits, check for CMS commits and
pull when the working tree is ready. Resolve content conflicts carefully; do not overwrite
an owner's newer edits with an old local copy. Before a Decap version upgrade, check sign-in,
editing, image upload and publishing in addition to the public website.

## Estimate form and handoff

Any element with `data-estimate-trigger` opens the same native dialog on that page.
Name, phone, email, address, desired start date and job description are all required.
The form blocks repeated clicks while sending and keeps entered values after an error.
A honeypot complements the provider's spam filtering; it does not replace server-side controls.

The public destination is `content/estimate.json`, editable in Turbo under
**Website content → Estimate form delivery**. It currently points to
`damian@savagedevgroup.com` for testing. This is separate from the business contact email
and the footer contact links, which use the business email and phone from home.json.

Delivery uses https://formsubmit.co/ through its AJAX endpoint. A new recipient requires
email activation. Provider acceptance triggers the success view; it does not prove inbox
delivery. A timeout also does not prove the request was never received, so the code does
not automatically retry.

**Outstanding verification as of December 23, 2026:** the initial network test timed out;
activation and end-to-end inbox delivery have not been confirmed. Do not treat the form
as production-ready until a labeled test has been received in the intended mailbox.

Before handing over:

1. Change the recipient to the owner's approved address and complete provider activation.
2. Send a clearly labeled test; verify inbox delivery, field contents and reply behavior.
3. Check provider spam controls and current service requirements.
4. When changing domains, update the canonical `_url` in `js/estimate.js` and verify activation again.

## Styling and code conventions

Use two-space indentation, descriptive comments for non-obvious behavior, and plain-text
CMS values. Explain dependencies and intent rather than narrating every statement.
`.editorconfig` and `.prettierrc.json` define the shared style. With Prettier 3.10.3:

```sh
npx prettier@3.10.3 --write 'docs/**/*.{html,css,js,json,yml}'
npx prettier@3.10.3 --check 'docs/**/*.{html,css,js,json,yml}'
```

Formatting is development-only; no package installation is required to serve the website.
The HTML formatter preserves whitespace-sensitive boundaries. Gold theme variables live
at the top of `styles.css`. Later rules contain intentional design refinements and override
earlier selectors. Search all occurrences and media queries before adjusting a component;
consolidate the cascade only as a separately verified refactor. Keep estimate dialog styles
scoped so they do not affect the photo viewer.

## Verification and deployment

Before pushing changes:

- Run the formatter check and `node --check` on changed JavaScript files.
- Parse edited JSON, including `admin/config.yml`; preserve schema relationships.
- Inspect the homepage, a service page and a category gallery on desktop and mobile.
- Check navigation, category filters, Load more, photo-dialog close/Escape, review arrows,
  and estimate-modal entry points. Test email delivery only with clearly labeled requests.
- Review `git diff --check`, the staged diff, and `git status` before committing.

The three public pages use a `?v=` content-hash suffix on the shared stylesheet URL.
When changing `styles.css`, refresh that suffix in all three HTML files so returning
visitors request the updated CSS instead of reusing an older cached copy.

Push to `origin/main`; GitHub Pages deployment follows separately. A successful Git push
is not itself proof that the latest deployment is live. Check the Pages deployment and
refresh the public site. For rollback, revert the relevant commit rather than force-pushing
shared history, especially when CMS edits may have landed since deployment.

Public HTML still includes `noindex,nofollow` while the site is being prepared. Remove it
from the appropriate pages only when the owner is ready for indexing. Configure the domain,
HTTPS and additional Turbo admin URL when moving off the GitHub Pages preview address.

Everything under `docs/` is public. Keep credentials, client notes and original uploads out
of that folder. `.gitignore` excludes local private material but cannot protect files already
tracked or deliberately added to Git. No OAuth secret or email-service credential belongs
in browser code.

The luxury theme preserves content and section order. Update its content-hash URL in all
three public HTML files whenever `luxury.css` changes, just as for `styles.css`.

The unified footer description is editable through `footerDescription` in homepage content.
Its service list and Facebook/Instagram destinations are maintained in all three HTML templates.
Contact updates target inner text spans to preserve the phone and envelope icons.

## Service article editing

Each service has an `article` object in `docs/content/services.json`: `title`, `intro`,
`metaDescription`, `sections` (heading/body), and `faqs` (question/answer). These fields
render only on the service detail page. `description` remains the homepage card copy.
The editor labels distinguish the two. Article bodies are plain text; blank lines create
paragraphs. Service detail titles and meta descriptions update for the selected service.
The preview pages still carry noindex until the owner approves public search indexing.

# Flatout Flooring — local Modern Craftsman website

Plain HTML, CSS, JavaScript. No package installation, build step, backend, analytics, cookies, or secret keys. Site files are in `docs/`, ready for GitHub Pages branch publishing from `/docs`. All links/assets are relative so a repository subpath works.

## Preview

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` from this folder, then open http://127.0.0.1:8000. Stop with Ctrl+C.

## Content and photography

- `docs/index.html`: homepage copy, contact details, navigation, footer.
- `docs/styles.css`: layout and theme. Gold colors are actual pixels from supplied logo: #D5B177 (light), #DEB87A (highlight), #B08B54 (mid).
- `docs/assets/brand-original.jpg`: supplied artwork, used without redrawing the logo.
- `docs/js/content.js`: gallery category and project entries. Add a project with `title`, `category`, `src`, `position`, `alt`, and `description`. The current `demoClass` images are temporary CSS windows into the approved concept; replace with standalone real photographs using `src`.
- Add approved, resized, metadata-stripped photos to `docs/assets/gallery/`. Keep private originals outside `docs/` in ignored `originals/`. Use descriptive lowercase filenames, optimized WebP or JPEG, and useful alt descriptions.
- Contact buttons open email/calling apps; there is no simulated form submission.

## Admin editing later

A Git-backed CMS can manage project records, photos and homepage copy while GitHub Pages stays static. A CMS requires authenticated Git access through a properly configured OAuth service/provider; GitHub Pages cannot run that service. No fake admin login is included. When a provider is chosen, move editable copy and gallery records into CMS-supported JSON/YAML and configure authenticated collection editing. Never put OAuth secrets or GitHub tokens in browser code.

## Before publishing

1. Replace illustrative photos and remove concept/disclaimer copy only after actual photos are installed.
2. Confirm services, business wording and contact information with owner.
3. Remove `noindex,nofollow` from index.html when ready for search engines.
4. Review `git status` and staged changes. `.gitignore` excludes local credentials, private material, originals and design outputs; it does not protect already tracked files or anything deliberately placed in the public site.
5. Create a GitHub repository and publish from branch `/docs` via Settings → Pages. Free Pages uses a public repository. Only approved public website material belongs in Git.
6. Configure custom domain and HTTPS later. No CNAME has been added and nothing is published by this project.

The sticky header is in CSS. Other styles can replace the theme/layout without changing gallery functionality. No production service or domain was changed.

## Content editor and expanded gallery (December 2026)

The live content source is now `docs/content/home.json`, `services.json`, and `gallery.json`. The old JS manifest is no longer loaded. All homepage photography (hero, service cards, category covers), logo and marble background can be replaced through the configured Decap image fields. Text fields cover hero, service cards/pages, about, process, gallery introduction and contact.

- `/admin/`: Decap editor. Until a real Turbo site ID is configured, shows an honest connection checklist instead of a broken login.
- `docs/admin/config.yml`: JSON syntax (valid YAML), pinned Decap 3.17.0 with Turbo backend. Set `backend.turbo_site_id` to the public site UUID. No tokens are needed in source.
- Turbo repository: `Savage-Development-Group/Flat_Out_Flooring`; branch `main`; config path `docs/admin/config.yml`.
- Allow admin URLs `http://127.0.0.1:8000/admin/` and `https://savage-development-group.github.io/Flat_Out_Flooring/admin/` in Turbo.
- Each of seven category records has an independent `cover` and ordered `photos` list. A cover is not automatically included in the full gallery: add it to the photos list too if desired.
- Five service cards link to service details. Flooring links to LVP/LVT, Carpet Squares and Tile Flooring categories.
- The home All tab displays exactly one cover per category. The full gallery All view also displays category covers; choosing a category shows 18 photos at a time, with Load more and an enlarged image viewer. Real uploaded photos use lazy-loaded image elements.
- Initial ~145 photos should be imported together by category after resizing and stripping metadata, avoiding 145 separate CMS saves. There are no client photos included yet. Ongoing additions can be made in each category’s Photos list and saved as a batch.
- CMS saves update GitHub; a local checkout needs `git pull` to see remote edits. GitHub Pages updates independently after publishing.

Only public-ready web assets belong in docs. Git ignore patterns do not remove previously committed material. Hosted authentication still requires the user’s Turbo account and repository authorization.

### Dedicated Gallery editor

The CMS sidebar now has **Gallery**, with one entry per job type. Each entry manages its homepage cover plus the ordered Photos list. Photos require an image, title and alt description; captions are optional. Add multiple entries and save the category once. Removing a photo entry removes it from the gallery but does not automatically delete the image from the Media library (it might be used elsewhere).

Category content is stored in `docs/content/galleries/<category-id>.json`. `docs/content/gallery.json` is now only the category index. The website loads these individual category files; the old nested Gallery entry under Website content has been removed. Reload the admin after deployment to see the Gallery sidebar section.

## Code formatting

Use two spaces for indentation and keep HTML, CSS, and JavaScript expanded and readable.
The shared `.editorconfig` and `.prettierrc.json` files define the project style.
Use Prettier 3.10.3 for consistent results:

```sh
npx prettier@3.10.3 --write 'docs/**/*.{html,css,js,json,yml}'
npx prettier@3.10.3 --check 'docs/**/*.{html,css,js,json,yml}'
```

Formatting is a development-only step; the website still requires no build process.
`docs/admin/config.yml` must remain JSON despite its extension because the admin page
loads it with `response.json()`. The formatter override preserves this requirement.

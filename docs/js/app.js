/**
 * Shared page controller for index.html, gallery.html and service.html.
 * body[data-page] selects page-specific rendering. Public content comes from
 * docs/content; keep those field names aligned with docs/admin/config.yml.
 * Relative URLs are intentional: GitHub Pages serves this site under a repo path.
 */
'use strict';
const $ = (s) => document.querySelector(s);
const page = document.body.dataset.page;
let data,
  selected = new URLSearchParams(location.search).get('category') || 'all',
  shown = 18;
// Render CMS copy as text, not HTML; rich markup is not part of the content schema.
const node = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};
// Accept supported same-origin image URLs. This is a rendering guard, not an upload validator.
function safeImage(path) {
  if (!path) return '';
  const url = new URL(path, document.baseURI);
  return url.origin === location.origin && url.pathname.match(/\.(png|jpe?g|webp|avif|gif)$/i)
    ? url.href
    : '';
}
// Shared image frame: CSS controls crop size; each CMS position value controls the focal point.
function photo(p, cls = 'gallery-photo') {
  const wrap = node('div', cls);
  const src = safeImage(p.image);
  if (src) {
    const img = node('img');
    img.src = src;
    img.alt = p.alt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.objectPosition = p.position || 'center';
    wrap.append(img);
  } else if (['shower-photo', 'backsplash-photo'].includes(p.demoClass)) {
    wrap.classList.add(p.demoClass);
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', p.alt || 'Concept image');
  } else {
    wrap.classList.add('empty-photo');
    wrap.append(node('span', '', 'Project photos coming soon'));
  }
  return wrap;
}
function setText(selector, value) {
  document.querySelectorAll(selector).forEach((el) => {
    el.textContent = value;
  });
}
// Apply shared branding/contact fields on every page and homepage fields where selectors exist.
function applyHome() {
  const h = data.home;
  const map = {
    '.hero h1': h.heroTitle,
    '.section-heading .eyebrow': h.servicesEyebrow,
    '.section-heading h2': h.servicesTitle,
    '#work h2': h.workTitle,
    '.gallery-intro h1': h.workTitle,
    '#about h2': h.aboutTitle,
    '#about-text': h.aboutText,
    '#about-closing': h.aboutClosing || '',
    '.process h2': h.processTitle,
    '.contact h2': h.contactTitle,
    '.contact-inner>p:not(.eyebrow)': h.contactText,
  };
  for (const [s, v] of Object.entries(map)) setText(s, v);
  if ($('.hero-photo')) {
    const url = safeImage(h.heroImage);
    $('.hero-photo').style.backgroundImage = url ? `url("${url}")` : 'none';
    $('.hero-photo').setAttribute('aria-label', h.heroAlt);
  }
  document.querySelectorAll('.process-grid article').forEach((el, i) => {
    if (h.process[i]) {
      el.querySelector('h3').textContent = h.process[i].title;
      el.querySelector('p').textContent = h.process[i].text;
    }
  });
  document.querySelectorAll('.brand img').forEach((img) => {
    if (safeImage(h.logo)) img.src = h.logo;
  });
  if (safeImage(h.logo))
    document.documentElement.style.setProperty('--footer-logo', `url("${safeImage(h.logo)}")`);
  if (safeImage(h.marble))
    document.documentElement.style.setProperty('--marble-image', `url("${safeImage(h.marble)}")`);
  // Update contact text inside its span so inline icons survive CMS refreshes.
  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
    a.href = 'mailto:' + encodeURIComponent(h.email).replace('%40', '@');
    const label = a.querySelector('[data-footer-email]');
    if (label) label.textContent = h.email;
  });
  document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
    a.href = 'tel:' + h.phone.replace(/[^+0-9]/g, '');
    const label = a.querySelector('[data-footer-phone]');
    if (label) label.textContent = h.phone;
    else a.textContent = h.phone;
  });
  if (h.footerDescription) setText('.unified-footer-description', h.footerDescription);
  setText('.image-disclaimer', h.imageNotice);
  // Keep the static list as a fallback for older CMS records lacking these fields.
  if (h.serviceAreaTitle) setText('#service-area-heading', h.serviceAreaTitle);
  const serviceArea = $('#service-area-cities');
  if (serviceArea && Array.isArray(h.serviceAreaCities)) {
    serviceArea.replaceChildren(...h.serviceAreaCities.map((city) => node('li', '', city)));
  }
}
// Service IDs remain stable deep links. Photos and headings link to their detail page;
// alternating rows are handled by CSS without changing the reading order.
function serviceCards() {
  const track = $('#service-track');
  if (!track) return;
  for (const service of data.services) {
    const article = node('article', 'service');
    const link = node('a', 'service-photo-link');
    link.href = 'service.html?service=' + encodeURIComponent(service.id);
    link.setAttribute('aria-label', 'Learn more about ' + service.title.toLowerCase());
    link.append(photo(service, 'photo'));
    const copy = node('div', 'service-copy');
    const heading = node('h3');
    const titleLink = node('a', 'service-title-link', service.title);
    titleLink.href = link.href;
    heading.append(titleLink);
    copy.append(heading, node('span', 'gold-line'), node('p', '', service.description));
    article.append(link, copy);
    track.append(article);
  }
}
function coverCard(c) {
  const a = node('a', 'gallery-card');
  a.href = 'gallery.html?category=' + encodeURIComponent(c.id);
  a.append(photo(c.cover));
  const cap = node('div', 'caption');
  cap.append(node('strong', '', c.title));
  a.append(cap);
  return a;
}
// Keep the full category in the viewer, including photos beyond the current grid batch.
let viewerPhotos = [];
let viewerIndex = 0;
function renderViewerPhoto() {
  const p = viewerPhotos[viewerIndex];
  const image = photo(p, 'viewer-photo');
  image.id = 'viewer-photo';
  image.querySelector('img').loading = 'eager';
  $('#viewer-photo').replaceWith(image);
  setText('#viewer-status', `Photo ${viewerIndex + 1} of ${viewerPhotos.length}`);
  for (const id of ['#previous-photo', '#next-photo']) {
    $(id).hidden = viewerPhotos.length < 2;
  }
}
function moveViewerPhoto(direction) {
  viewerIndex = (viewerIndex + direction + viewerPhotos.length) % viewerPhotos.length;
  renderViewerPhoto();
}
function openPhoto(p, items) {
  viewerPhotos = items;
  viewerIndex = items.indexOf(p);
  renderViewerPhoto();
  $('#viewer').showModal();
  document.body.classList.add('modal-open');
}
// Homepage filters and the full gallery's All view show category covers only.
// Individual category pages render photos in batches of 18; this keeps the homepage compact.
function renderGallery() {
  const g = $('#gallery');
  if (!g) return;
  g.replaceChildren();
  const cats = data.categories.filter((c) => selected === 'all' || c.id === selected);
  const isCovers = page === 'home' || selected === 'all';
  g.classList.toggle('photo-gallery', !isCovers);
  if (isCovers) {
    for (const c of cats) g.append(coverCard(c));
    setText('#gallery-status', `${cats.length} ${cats.length === 1 ? 'category' : 'categories'}`);
  } else {
    const items = cats.flatMap((c) => c.photos || []);
    for (const p of items.slice(0, shown)) {
      const b = node('button', 'gallery-card');
      b.type = 'button';
      b.setAttribute('aria-label', 'View ' + p.title);
      b.append(photo(p));
      b.onclick = () => openPhoto(p, items);
      g.append(b);
    }
    setText('#gallery-status', `${Math.min(shown, items.length)} of ${items.length} photos`);
    if (!items.length) {
      const empty = node('div', 'gallery-empty');
      empty.append(
        node('h2', '', 'The next chapter is coming.'),
        node(
          'p',
          '',
          'Project photos will appear here as they are added. In the meantime, let’s talk about your ideas.',
        ),
      );
      const a = node('a', 'text-link', 'Discuss your project');
      a.href = 'index.html#contact';
      empty.append(a);
      g.append(empty);
    }
    if ($('#load-more')) $('#load-more').hidden = shown >= items.length;
  }
  if (isCovers && $('#load-more')) $('#load-more').hidden = true;
  document
    .querySelectorAll('#filters button')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === selected)));
}
// Unknown category URLs fall back to All. Changing filters resets pagination and updates gallery URLs.
function setupGallery() {
  if (!$('#filters')) return;
  if (selected !== 'all' && !data.categories.some((c) => c.id === selected)) selected = 'all';
  const filters =
    page === 'home' ? data.categories : [{ id: 'all', title: 'All' }, ...data.categories];
  for (const c of filters) {
    const b = node('button', '', c.title);
    b.type = 'button';
    b.dataset.id = c.id;
    b.onclick = () => {
      selected = c.id;
      shown = 18;
      if (page === 'gallery')
        history.replaceState(
          null,
          '',
          'gallery.html' + (selected === 'all' ? '' : '?category=' + encodeURIComponent(selected)),
        );
      renderGallery();
    };
    $('#filters').append(b);
  }
  if ($('#load-more'))
    $('#load-more').onclick = () => {
      shown += 18;
      renderGallery();
    };
  renderGallery();
}
// services[].categories references IDs from gallery.json, grouping three flooring categories under one service.
function servicePage() {
  if (page !== 'service') return;
  const id = new URLSearchParams(location.search).get('service');
  const s = data.services.find((x) => x.id === id);
  const host = $('#service-detail');
  if (!s) {
    host.append(node('h1', '', 'Choose your next project.'));
    for (const item of data.services) {
      const a = node('a', 'button', item.title);
      a.href = 'service.html?service=' + item.id;
      host.append(a);
    }
    return;
  }
  // Article fields belong only to detail pages; homepage cards retain description.
  const article = s.article;
  document.title = s.title + ' in Sussex, WI | Flatout Flooring';
  if (article?.metaDescription) {
    document.querySelector('meta[name="description"]').content = article.metaDescription;
  }
  host.classList.add('service-hero');
  const copy = node('div');
  copy.append(
    node('p', 'eyebrow', 'Flatout Flooring / ' + s.title),
    node('h1', '', article?.title || s.headline),
    node('p', 'intro-copy', article?.intro || s.description),
  );
  const ul = node('ul', 'service-features');
  s.features.forEach((f) => ul.append(node('li', '', f)));
  copy.append(ul);
  host.append(copy, photo(s, 'service-detail-photo'));
  // Plain-text CMS sections avoid arbitrary HTML and keep a consistent heading hierarchy.
  if (article) {
    const reading = node('section', 'section service-article');
    const content = node('article', 'service-article-inner');
    content.setAttribute('aria-label', s.title + ' project guide');
    for (const section of article.sections || []) {
      const block = node('section', 'service-article-section');
      block.append(node('h2', '', section.heading));
      for (const paragraph of section.body.split(/\n\s*\n/)) {
        if (paragraph.trim()) block.append(node('p', '', paragraph.trim()));
      }
      content.append(block);
    }
    if (article.faqs?.length) {
      const faq = node('section', 'service-faq');
      faq.append(node('h2', '', 'Common questions about ' + s.title.toLowerCase()));
      for (const item of article.faqs) {
        const entry = node('details', 'service-faq-item');
        entry.append(node('summary', '', item.question), node('p', '', item.answer));
        faq.append(entry);
      }
      content.append(faq);
    }
    reading.append(content);
    host.after(reading);
  }

  for (const id of s.categories) {
    const c = data.categories.find((x) => x.id === id);
    if (c) $('#service-categories').append(coverCard(c));
  }
}
// Shared navigation and photo-viewer elements are required by all three public page templates.
const menu = $('.menu-toggle'),
  nav = $('#navigation');
// Keep visual state, accessible state and the toggle label synchronized.
function setMenuOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
  nav.classList.toggle('open', open);
}
menu.onclick = () => setMenuOpen(menu.getAttribute('aria-expanded') !== 'true');
nav.onclick = (event) => {
  if (event.target.closest('a, [data-estimate-trigger]')) setMenuOpen(false);
};
document.addEventListener('click', (event) => {
  if (!event.target.closest('.header')) setMenuOpen(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menu.focus();
  }
});
// Do not retain a hidden open menu when switching between desktop and mobile.
matchMedia('(max-width: 900px)').addEventListener('change', () => setMenuOpen(false));
$('#previous-photo').onclick = () => moveViewerPhoto(-1);
$('#next-photo').onclick = () => moveViewerPhoto(1);
$('#viewer').addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    moveViewerPhoto(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
$('#close-viewer').onclick = () => $('#viewer').close();
$('#viewer').addEventListener('close', () => document.body.classList.remove('modal-open'));
// Footer copyright year is fixed at 2020 by owner request.
// Load the category index first, then its independent CMS-managed files.
// Render only after the complete content set is ready; surface failures without replacing the static page.
(async () => {
  try {
    const [home, services, gallery] = await Promise.all(
      ['home', 'services', 'gallery'].map(async (name) => {
        const r = await fetch('content/' + name + '.json', { cache: 'no-cache' });
        if (!r.ok) throw Error('Content unavailable');
        return r.json();
      }),
    );
    const categories = await Promise.all(
      gallery.categories.map(async (c) => {
        const r = await fetch('content/galleries/' + encodeURIComponent(c.id) + '.json', {
          cache: 'no-cache',
        });
        if (!r.ok) throw Error('Gallery category unavailable');
        return r.json();
      }),
    );
    data = { home, services: services.services, categories };
    applyHome();
    serviceCards();
    setupGallery();
    servicePage();
  } catch (e) {
    const p = node(
      'p',
      'content-error',
      'Content could not be loaded. Please refresh or contact us directly.',
    );
    $('#main').prepend(p);
    console.error(e);
  }
})();

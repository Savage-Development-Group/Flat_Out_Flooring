/**
 * Interaction-only controller. All public copy, images and links live in HTML.
 * Relative links support both GitHub Pages project hosting and a custom domain.
 */
'use strict';
const $ = (selector) => document.querySelector(selector);
// Preserve bookmarks to the former query-string service/gallery routes.
const legacyRoutes = {
  service: ['flooring', 'showers', 'backsplashes', 'staircases', 'fireplaces', 'self-leveling'],
  category: [
    'lvp-lvt',
    'carpet-squares',
    'staircases',
    'tile-flooring',
    'fireplaces',
    'backsplashes',
    'showers',
    'self-leveling',
  ],
};
for (const [key, ids] of Object.entries(legacyRoutes)) {
  const id = new URLSearchParams(location.search).get(key);
  const prefix = key === 'service' ? 'service' : 'gallery';
  if (location.pathname.endsWith('/' + prefix + '.html') && ids.includes(id)) {
    location.replace(prefix + '-' + id + '.html' + location.hash);
  }
}
// Homepage filtering only changes visibility of existing category-cover links.
if (document.body.dataset.page === 'home') {
  document.querySelectorAll('#filters button').forEach((button) => {
    button.addEventListener('click', () => {
      document
        .querySelectorAll('#filters button')
        .forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      document.querySelectorAll('#gallery [data-category]').forEach((card) => {
        card.hidden = card.dataset.category !== button.dataset.id;
      });
      $('#gallery-status').textContent = `${button.textContent.trim()} gallery selected.`;
    });
  });
}
// The photo viewer reads the complete current category directly from its HTML grid.
const viewerPhotos = [...document.querySelectorAll('#gallery button.gallery-card img')];
let viewerIndex = 0;
function renderViewerPhoto() {
  const image = viewerPhotos[viewerIndex].cloneNode(true);
  image.loading = 'eager';
  $('#viewer-photo').replaceChildren(image);
  $('#viewer-status').textContent = `Photo ${viewerIndex + 1} of ${viewerPhotos.length}`;
  for (const selector of ['#previous-photo', '#next-photo'])
    $(selector).hidden = viewerPhotos.length < 2;
}
function moveViewerPhoto(direction) {
  if (!viewerPhotos.length) return;
  viewerIndex = (viewerIndex + direction + viewerPhotos.length) % viewerPhotos.length;
  renderViewerPhoto();
}
viewerPhotos.forEach((image, index) =>
  image.closest('button').addEventListener('click', () => {
    viewerIndex = index;
    renderViewerPhoto();
    $('#viewer').showModal();
    document.body.classList.add('modal-open');
  }),
);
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

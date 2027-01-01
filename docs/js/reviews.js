/** Rotate the review figures authored directly in index.html. */
'use strict';
(function setupReviews() {
  const section = document.querySelector('#reviews');
  if (!section) return;
  const slides = section.querySelector('#review-slides');
  const reviews = [...slides.children];
  if (reviews.length < 2) return;
  // Rotation respects reduced motion and pauses during hover/focus or when the section/tab is hidden.
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0,
    timer,
    paused = reducedMotion.matches,
    hovered = false,
    focused = false,
    visible = false;
  // CSS reserves space for every slide to prevent height jumps between short and long quotes.
  const show = (next) => {
    index = (next + reviews.length) % reviews.length;
    [...slides.children].forEach((slide, i) => {
      slide.hidden = i !== index;
    });
    section.querySelector('#review-count').textContent =
      `${String(index + 1).padStart(2, '0')} / ${String(reviews.length).padStart(2, '0')}`;
  };
  // Always clear the previous timer before reevaluating whether rotation should run.
  const schedule = () => {
    clearInterval(timer);
    slides.setAttribute('aria-live', paused || focused ? 'polite' : 'off');
    if (!paused && !hovered && !focused && visible && !document.hidden)
      timer = setInterval(() => show(index + 1), 7000);
  };
  section.querySelector('#review-prev').onclick = () => {
    show(index - 1);
    schedule();
  };
  section.querySelector('#review-next').onclick = () => {
    show(index + 1);
    schedule();
  };
  section.addEventListener('mouseenter', () => {
    hovered = true;
    schedule();
  });
  section.addEventListener('mouseleave', () => {
    hovered = false;
    schedule();
  });
  section.addEventListener('focusin', () => {
    focused = true;
    schedule();
  });
  section.addEventListener('focusout', (event) => {
    if (!section.contains(event.relatedTarget)) {
      focused = false;
      schedule();
    }
  });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', (event) => {
    paused = event.matches;
    schedule();
  });
  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      schedule();
    },
    { threshold: 0.2 },
  ).observe(section);
  show(0);
  schedule();
})();

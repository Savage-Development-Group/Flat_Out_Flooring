/** Rotate the review figures authored directly in index.html. */
'use strict';
(function setupReviews() {
  const section = document.querySelector('#reviews');
  if (!section) return;
  const slides = section.querySelector('#review-slides');
  const reviews = [...slides.children];
  if (reviews.length < 2) return;
  // Rotation respects reduced motion and pauses during hover/focus or when the section/tab is hidden.
  const rotationButton = section.querySelector('#review-pause');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0,
    timer,
    paused = reducedMotion.matches,
    explicitPlay = false,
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
    const playing = !paused && (explicitPlay || (!hovered && !focused));
    slides.setAttribute('aria-live', playing ? 'off' : 'polite');
    rotationButton.textContent = paused ? 'Play reviews' : 'Pause reviews';
    if (playing && visible && !document.hidden) timer = setInterval(() => show(index + 1), 7000);
  };
  rotationButton.onclick = () => {
    paused = !paused;
    explicitPlay = !paused;
    schedule();
  };
  section.querySelector('#review-prev').onclick = () => {
    paused = true;
    explicitPlay = false;
    show(index - 1);
    schedule();
  };
  section.querySelector('#review-next').onclick = () => {
    paused = true;
    explicitPlay = false;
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
  section.addEventListener('focusin', (event) => {
    focused = true;
    // Keyboard interaction stops rotation until the visitor explicitly starts it again.
    if (event.target !== rotationButton || event.target.matches(':focus-visible')) {
      paused = true;
      explicitPlay = false;
    }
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
    explicitPlay = false;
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

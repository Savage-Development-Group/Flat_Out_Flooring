/**
 * Homepage review carousel, populated from the Decap-managed reviews.json file.
 * Keep quote text and attribution in content, not in the HTML template.
 * Preview records are a fallback only when the real list is empty and showPreview is true.
 */
'use strict';
(async function setupReviews() {
  const section = document.querySelector('#reviews');
  if (!section) return;
  try {
    const response = await fetch('content/reviews.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Reviews unavailable');
    const content = await response.json();
    const reviews = (content.reviews || []).filter(
      (review) => review.quote?.trim() && review.name?.trim(),
    );
    const preview = !reviews.length && content.showPreview === true;
    if (preview)
      reviews.push(
        {
          quote:
            'A few words about the finished space. Your customer’s own story will take center stage here.',
          name: 'Sample review layout',
          project: 'Flooring project · Preview only',
        },
        {
          quote:
            'The details that made a difference. Add a real customer’s experience with their shower or tile project here.',
          name: 'Sample review layout',
          project: 'Shower & tile project · Preview only',
        },
        {
          quote:
            'A space worth talking about. Share an authentic customer quote about their project from start to finish.',
          name: 'Sample review layout',
          project: 'Home project · Preview only',
        },
      );
    if (!reviews.length) return;
    section.querySelector('h2').textContent = content.title || 'What your neighbors say about us.';
    section.querySelector('.eyebrow').textContent = content.eyebrow || 'Good work. Kind words.';
    const slides = section.querySelector('#review-slides');
    // All review content is inserted as plain text; markup in a quote must not execute.
    const create = (tag, className, text) => {
      const element = document.createElement(tag);
      element.className = className;
      element.textContent = text;
      return element;
    };
    reviews.forEach((review, index) => {
      const slide = create('figure', 'review-slide', '');
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `${index + 1} of ${reviews.length}`);
      slide.hidden = index !== 0;
      const mark = create('span', 'review-quote-mark', '“');
      mark.setAttribute('aria-hidden', 'true');
      const caption = create('figcaption', 'review-attribution', '');
      caption.append(create('strong', '', review.name));
      if (review.project) caption.append(create('span', '', review.project));
      slide.append(mark, create('blockquote', '', review.quote), caption);
      slides.append(slide);
    });
    section.hidden = false;
    if (reviews.length < 2) return;
    section.querySelector('.review-controls').hidden = false;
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
  } catch (error) {
    console.error('Could not load reviews:', error);
  }
})();

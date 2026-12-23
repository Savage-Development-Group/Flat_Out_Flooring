// Public content only. Later a CMS can write this data as JSON.
// Each photo can use src + position instead of demoClass; images stay in assets/gallery/.
window.FOF_CONTENT = {
  categories: ['All', 'Flooring', 'Showers & Tile', 'Backsplashes'],
  projects: [
    {
      title: 'A calmer kind of everyday',
      category: 'Showers & Tile',
      demoClass: 'shower-photo',
      alt: 'Illustrative walk-in shower with warm stone tile',
      description:
        'Inspiration for a thoughtfully tiled shower. Concept image, not a completed client project.',
    },
    {
      title: 'The finishing touch',
      category: 'Backsplashes',
      demoClass: 'backsplash-photo',
      alt: 'Illustrative cream tile backsplash with wood cabinetry',
      description:
        'Warm tones and detailed tilework for the heart of the home. Concept image, not a completed client project.',
    },
    {
      title: 'Warmth from the ground up',
      category: 'Flooring',
      src: 'assets/hero.png',
      position: 'center 85%',
      alt: 'Illustrative living room with natural oak flooring',
      description:
        'Flooring inspiration for a welcoming space. Concept image, not a completed client project.',
    },
  ],
};

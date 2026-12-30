/** A3 · Colour field. Change BASE to '' to promote this design to the site root. */
export const BASE = '/v/a3';

/** Internal href under this design's base, always with a trailing slash. */
export const link = (path = '/') => {
  const clean = '/' + path.replace(/^\/+|\/+$/g, '');
  return `${BASE}${clean === '/' ? '/' : clean + '/'}`;
};

/** Colours a section owns. Bands and markers read from here. */
export const sectionColour = {
  blog: 'yellow',
  talks: 'blue',
  projects: 'ground',
  music: 'red',
  art: 'red',
} as const;

/** The six projects on the home page, by content id, in the order they are shown. */
export const homeProjects = ['geoquest', 'airwaves', 'plasma', 'frex', 'kaoss-effect', 'window-resizer'];

/** Disc styles handed to project categories, in first-appearance order. */
export const categoryDiscs = ['blue', 'red', 'yellow', 'ink', 'ring'] as const;
export const discFor = (categories: string[], name: string) =>
  categoryDiscs[Math.max(0, categories.indexOf(name)) % categoryDiscs.length];

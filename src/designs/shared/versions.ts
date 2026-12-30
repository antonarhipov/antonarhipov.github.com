/**
 * The design versions under review. Used by the preview bar (VersionBar.astro) and the landing
 * page (/v/). Delete together with src/designs and src/pages/v once a version is promoted.
 */

/** The site as it is today, at the root. It carries the preview bar too, as the baseline. */
export const currentSite = { id: 'current', name: 'Current', note: 'The site as it is today.' } as const;

export const versions = [
  { id: 'd1', code: 'D1', name: 'Index', note: 'The calm one. White page, large type, everything in one list.' },
  { id: 'ide', code: 'B2 + B3', name: 'IDE', note: 'The whole site as an IDE window, with a debugger that steps through it. Dark and light.' },
  { id: 'b4', code: 'B4', name: 'Presentation', note: 'Paper and ink, large code. Each step is the next slide.' },
  { id: 'a1', code: 'A1', name: 'Compass', note: 'Minimal, with compass drawings for decoration.' },
  { id: 'a3', code: 'A3', name: 'Colour field', note: 'The festive one: three primaries and big discs.' },
] as const;

export type VersionId = (typeof versions)[number]['id'] | typeof currentSite.id;

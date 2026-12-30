/**
 * D1 · Index. To promote this design to the site root, set BASE to '' and move
 * src/pages/v/d1/* to src/pages/.
 */
export const ID = 'd1';
export const BASE = '/v/d1';

/** Internal href under this design's base, always with a trailing slash. */
export function link(path = '/'): string {
  const clean = `/${path}`.replace(/\/+/g, '/');
  const withSlash = clean.endsWith('/') || clean.includes('#') ? clean : `${clean}/`;
  return `${BASE}${withSlash}`;
}

/** "02" style numerals used in margins and counts. */
export const pad2 = (n: number) => String(n).padStart(2, '0');

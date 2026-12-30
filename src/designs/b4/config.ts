/** B4 · Presentation mode. Change BASE to '' to promote this design to the site root. */
export const BASE = '/v/b4';

/** Internal href: link('/talks/') -> '/v/b4/talks/' */
export const link = (path = '/') => `${BASE}${path.startsWith('/') ? path : `/${path}`}`;

/** The files shown as tabs, in order. */
export const files = [
  { name: 'Home.kt', path: '/' },
  { name: 'Blog.kt', path: '/blog/' },
  { name: 'Talks.kt', path: '/talks/' },
  { name: 'Projects.kt', path: '/projects/' },
  { name: 'Music.kt', path: '/music/' },
  { name: 'Art.kt', path: '/art/' },
] as const;

export const SITE_LABEL = 'antonarhipov.com';

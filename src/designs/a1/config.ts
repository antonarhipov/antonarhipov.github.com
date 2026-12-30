/** A1 · Compass. Change BASE to '' to promote this design to the site root. */
export const ID = 'a1';
export const BASE = '/v/a1';

/** Internal link with a trailing slash: link('/talks/') -> '/v/a1/talks/'. */
export const link = (path = '/') => `${BASE}${path.startsWith('/') ? path : `/${path}`}`;

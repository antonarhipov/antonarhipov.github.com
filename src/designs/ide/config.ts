/** Where this design is mounted. Promoting it to the site root is: BASE = ''. */
export const BASE = '/v/ide';

/** Internal href for a site path such as '/', '/blog/' or '/talks/<id>/'. */
export const link = (path = '/') => `${BASE}${path.startsWith('/') ? path : `/${path}`}`;

export const PROJECT_NAME = 'antonarhipov.com';
export const PACKAGE = 'com.antonarhipov';
export const RUN_CONFIG = 'HomeKt';

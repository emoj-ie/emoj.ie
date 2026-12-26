import { defineParams } from '@sveltejs/kit/params';

/** Locales served under a URL prefix (issue #22). EN is the absent-param
 * default — existing unprefixed URLs never change. Returning undefined
 * rejects the param, so /fr/ is a 404, not a page. */
export const params = defineParams({
  locale: (param) => (param === 'ga' ? param : undefined),
});

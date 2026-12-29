import type { Handle } from '@sveltejs/kit/hooks';

/** Set <html lang> per locale (issue #22). Runs at prerender time, so the
 * static output carries the right lang attribute. */
export const handle: Handle = async ({ event, resolve }) => {
  const lang = event.params.lang === 'ga' ? 'ga' : 'en';
  return resolve(event, {
    transformPageChunk: ({ html }) => {
      const page = html.replace('<html lang="en"', `<html lang="${lang}"`);
      // The Irish site goes on a home screen as itself, and opens in Irish.
      return lang === 'ga' ? page.replace('site.webmanifest', 'site.ga.webmanifest') : page;
    },
  });
};

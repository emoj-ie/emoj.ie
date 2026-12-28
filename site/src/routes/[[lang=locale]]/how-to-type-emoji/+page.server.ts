import { typingWays } from '#lib/discovery/typing';
import { localeFromParam } from '#lib/i18n/messages';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = ({ params }) => {
  const locale = localeFromParam(params.lang);
  return {
    locale,
    ways: typingWays(locale === 'ga'),
    altPath: locale === 'ga' ? '/how-to-type-emoji/' : '/ga/how-to-type-emoji/',
    alternates: { en: '/how-to-type-emoji/', ga: '/ga/how-to-type-emoji/' },
  };
};

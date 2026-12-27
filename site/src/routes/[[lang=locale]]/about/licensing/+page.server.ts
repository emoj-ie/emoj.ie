import { localeFromParam } from '#lib/i18n/messages';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = ({ params }) => {
  const locale = localeFromParam(params.lang);
  return {
    locale,
    altPath: locale === 'ga' ? '/about/licensing/' : '/ga/about/licensing/',
    alternates: { en: '/about/licensing/', ga: '/ga/about/licensing/' },
  };
};

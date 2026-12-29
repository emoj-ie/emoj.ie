import { colourCards } from '#lib/discovery/cards';
import { localeFromParam } from '#lib/i18n/messages';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = ({ params }) => {
  const locale = localeFromParam(params.lang);
  return {
    locale,
    cards: colourCards(locale, 'colours'),
    altPath: locale === 'ga' ? '/emoji-by-colour/' : '/ga/emoji-by-colour/',
    alternates: { en: '/emoji-by-colour/', ga: '/ga/emoji-by-colour/' },
    bodyClass: 'page-category',
  };
};

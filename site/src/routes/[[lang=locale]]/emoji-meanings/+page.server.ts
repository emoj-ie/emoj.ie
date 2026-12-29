import { meaningCards } from '#lib/discovery/cards';
import { localeFromParam } from '#lib/i18n/messages';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = ({ params }) => {
  const locale = localeFromParam(params.lang);
  return {
    locale,
    cards: meaningCards(locale),
    altPath: locale === 'ga' ? '/emoji-meanings/' : '/ga/emoji-meanings/',
    alternates: { en: '/emoji-meanings/', ga: '/ga/emoji-meanings/' },
    bodyClass: 'page-category',
  };
};

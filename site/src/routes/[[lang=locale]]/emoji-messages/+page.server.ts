import { messageCards } from '#lib/discovery/cards';
import { localeFromParam } from '#lib/i18n/messages';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = ({ params }) => {
  const locale = localeFromParam(params.lang);
  return {
    locale,
    cards: messageCards(locale),
    altPath: locale === 'ga' ? '/emoji-messages/' : '/ga/emoji-messages/',
    alternates: { en: '/emoji-messages/', ga: '/ga/emoji-messages/' },
    bodyClass: 'page-category',
  };
};

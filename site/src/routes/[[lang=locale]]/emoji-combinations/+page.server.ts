import { COMBINATIONS } from '#lib/discovery/combinations';
import { localeFromParam } from '#lib/i18n/messages';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = ({ params }) => {
  const locale = localeFromParam(params.lang);
  return {
    locale,
    count: COMBINATIONS.reduce((n, s) => n + s.items.length, 0),
    sets: COMBINATIONS.map((s) => ({
      id: s.id,
      glyph: s.glyph ?? s.items[0][0],
      name: s[locale],
      items: s.items,
    })),
    altPath: locale === 'ga' ? '/emoji-combinations/' : '/ga/emoji-combinations/',
    alternates: { en: '/emoji-combinations/', ga: '/ga/emoji-combinations/' },
  };
};

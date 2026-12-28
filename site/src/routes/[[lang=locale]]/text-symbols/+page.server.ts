import { TEXT_SYMBOLS } from '#lib/discovery/text-symbols';
import { localeFromParam } from '#lib/i18n/messages';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = ({ params }) => {
  const locale = localeFromParam(params.lang);
  return {
    locale,
    sets: TEXT_SYMBOLS.map((s) => ({
      id: s.id,
      glyph: s.glyph ?? s.items[0][0],
      name: s[locale],
      items: s.items,
    })),
    altPath: locale === 'ga' ? '/text-symbols/' : '/ga/text-symbols/',
    alternates: { en: '/text-symbols/', ga: '/ga/text-symbols/' },
  };
};

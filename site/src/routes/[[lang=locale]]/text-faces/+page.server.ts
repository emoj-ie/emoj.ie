import { TEXT_FACES } from '#lib/discovery/text-faces';
import { localeFromParam } from '#lib/i18n/messages';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = ({ params }) => {
  const locale = localeFromParam(params.lang);
  return {
    locale,
    sets: TEXT_FACES.map((s) => ({
      id: s.id,
      glyph: s.glyph ?? s.items[0][0],
      name: s[locale],
      items: s.items,
    })),
    altPath: locale === 'ga' ? '/text-faces/' : '/ga/text-faces/',
    alternates: { en: '/text-faces/', ga: '/ga/text-faces/' },
  };
};

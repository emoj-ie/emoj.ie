import { THEMES, taste } from '#lib/discovery/combinations';
import { localeFromParam } from '#lib/i18n/messages';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = ({ params }) => {
  const locale = localeFromParam(params.lang);
  return {
    locale,
    count: THEMES.reduce((n, t) => n + t.pairs.length + t.threes.length, 0),
    sets: THEMES.map((t) => ({
      id: t.slug,
      glyph: t.glyph,
      name: t[locale],
      href: `${locale === 'ga' ? '/ga' : ''}/emoji-combinations/${t.slug}/`,
      items: taste(t).map((text): [string] => [text]),
    })),
    altPath: locale === 'ga' ? '/emoji-combinations/' : '/ga/emoji-combinations/',
    alternates: { en: '/emoji-combinations/', ga: '/ga/emoji-combinations/' },
  };
};

import { error } from '@sveltejs/kit';
import { messageCards } from '#lib/discovery/cards';
import { THEMES } from '#lib/discovery/combinations';
import { MESSAGE_THEMES } from '#lib/discovery/messages';
import { localeFromParam } from '#lib/i18n/messages';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;
export const entries: EntryGenerator = () =>
  MESSAGE_THEMES.flatMap(({ slug }) => [{ slug }, { lang: 'ga', slug }]);

export const load: PageServerLoad = ({ params }) => {
  const locale = localeFromParam(params.lang);
  const theme = MESSAGE_THEMES.find((m) => m.slug === params.slug);
  if (!theme) error(404, 'Not found');
  const path = `/emoji-messages/${theme.slug}/`;
  return {
    locale,
    theme: {
      slug: theme.slug,
      glyph: theme.glyph,
      world: theme.world,
      name: theme[locale],
      // A page is in one language: the other one has its own page.
      messages: locale === 'ga' ? theme.irish.map(([text]) => text) : theme.english,
    },
    cards: messageCards(locale, theme.slug),
    hasCombinations: THEMES.some((c) => c.slug === theme.slug),
    altPath: locale === 'ga' ? path : `/ga${path}`,
    alternates: { en: path, ga: `/ga${path}` },
    bodyClass: 'page-category',
  };
};

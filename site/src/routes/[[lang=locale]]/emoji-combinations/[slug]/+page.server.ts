import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { toTile } from '#lib/data/make-tiles';
import { findByGlyph } from '#lib/data/popular';
import { THEMES, emojiIn } from '#lib/discovery/combinations';
import { localeFromParam } from '#lib/i18n/messages';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
  THEMES.flatMap(({ slug }) => [{ slug }, { lang: 'ga', slug }]);

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const theme = THEMES.find((t) => t.slug === params.slug);
  if (!theme) error(404, 'Unknown theme');

  const model = await loadEmojiModel();
  const path = `/emoji-combinations/${theme.slug}/`;
  const prefix = locale === 'ga' ? '/ga' : '';
  const used = [...theme.pairs, ...theme.threes].flatMap(emojiIn);
  const entriesUsed = new Set(used.map((glyph) => findByGlyph(model.emojiEntries, glyph)));

  return {
    path,
    world: theme.world,
    glyph: theme.glyph,
    name: theme[locale],
    pairs: theme.pairs,
    threes: theme.threes,
    items: [...entriesUsed].filter((e) => e !== undefined).map((e) => toTile(e, locale)),
    siblings: THEMES.map((t) => ({
      href: `${prefix}/emoji-combinations/${t.slug}/`,
      glyph: t.glyph,
      name: t[locale],
    })),
    locale,
    altPath: locale === 'ga' ? path : `/ga${path}`,
    alternates: { en: path, ga: `/ga${path}` },
  };
};

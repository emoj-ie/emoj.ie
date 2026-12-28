import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { toTile } from '#lib/data/make-tiles';
import { findByGlyph } from '#lib/data/popular';
import { COLOURS } from '#lib/discovery/colours';
import { localeFromParam } from '#lib/i18n/messages';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
  COLOURS.flatMap(({ slug }) => [{ slug }, { lang: 'ga', slug }]);

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const colour = COLOURS.find((c) => c.slug === params.slug);
  if (!colour) error(404, 'Unknown colour');

  const model = await loadEmojiModel();
  const path = `/emoji-by-colour/${colour.slug}/`;
  const prefix = locale === 'ga' ? '/ga' : '';

  return {
    path,
    world: colour.world,
    ...colour[locale],
    items: colour.emoji.map((glyph) => {
      const entry = findByGlyph(model.emojiEntries, glyph);
      if (!entry) error(500, `No entry for ${glyph}`);
      return toTile(entry, locale);
    }),
    siblings: COLOURS.map((c) => ({
      href: `${prefix}/emoji-by-colour/${c.slug}/`,
      glyph: c.emoji[0],
      name: c[locale].name,
    })),
    locale,
    altPath: locale === 'ga' ? path : `/ga${path}`,
    alternates: { en: path, ga: `/ga${path}` },
    bodyClass: 'page-category',
  };
};

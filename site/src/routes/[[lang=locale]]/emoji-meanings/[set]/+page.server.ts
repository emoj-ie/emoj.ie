import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { toTile } from '#lib/data/make-tiles';
import type { EmojiEntry } from '#lib/data/types';
import { meaningCards } from '#lib/discovery/cards';
import { CONTINENTS, MEANING_SETS, meaningSet } from '#lib/discovery/meaning-sets';
import { gaEntryForHex } from '#lib/i18n/ga-slugs';
import { localeFromParam } from '#lib/i18n/messages';
import { subgroupName } from '#lib/i18n/taxonomy';
import { describeEmoji, flagLetters } from '#lib/utils/meaning';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;
export const entries: EntryGenerator = () =>
  MEANING_SETS.flatMap(({ slug }) => [{ set: slug }, { lang: 'ga', set: slug }]);

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const set = meaningSet(params.set);
  if (!set) error(404, 'Not found');
  const model = await loadEmojiModel();
  const base = model.emojiEntries.filter((e) => !e.isVariant && !e.group.startsWith('extras-'));

  const describe = (e: EmojiEntry) => {
    if (locale === 'en') return describeEmoji(e);
    const ga = gaEntryForHex(e.hexcode);
    const words = ga?.keywords.filter((k) => k !== ga.annotation && k !== 'bratach') ?? [];
    return words.slice(0, 6).join(', ');
  };
  const section = (name: string, list: EmojiEntry[]) => ({
    name,
    items: list.map((e) => ({ tile: toTile(e, locale), meaning: describe(e) })),
  });

  const sections = set.groups.map((keys) =>
    section(
      keys
        .map((key) => subgroupName(locale, key))
        .map((name, i) => (i ? name[0].toLowerCase() + name.slice(1) : name))
        .join(locale === 'ga' ? ' agus ' : ' and '),
      keys.flatMap((key) => base.filter((e) => e.subgroup === key))
    )
  );
  if (set.slug === 'flags') {
    const byLetters = new Map(
      base.filter((e) => e.subgroup === 'country-flag').map((e) => [flagLetters(e.emoji), e])
    );
    const nations = base.filter((e) => /^\u{1F3F4}[\u{E0061}-\u{E007A}]/u.test(e.emoji));
    for (const c of CONTINENTS) {
      const flags = c.flags.split(' ').map((letters) => byLetters.get(letters)!);
      const list = section(c[locale], c.en === 'Europe' ? [...flags, ...nations] : flags);
      const [first, ...rest] = list.items;
      rest.sort((a, b) => a.tile[2].localeCompare(b.tile[2], locale));
      // Ireland leads Europe; every other list is A to Z.
      list.items =
        c.en === 'Europe'
          ? [first, ...rest]
          : [first, ...rest].sort((a, b) => a.tile[2].localeCompare(b.tile[2], locale));
      sections.push(list);
    }
    sections.push(
      section(locale === 'ga' ? 'Bratacha eile' : 'Other flags', [
        ...base.filter((e) => e.subgroup === 'flag'),
        byLetters.get('UN')!,
      ])
    );
  }

  const path = `/emoji-meanings/${set.slug}/`;
  return {
    locale,
    slug: set.slug,
    cards: meaningCards(locale, set.slug),
    glyph: set.glyph,
    world: set.world,
    words: set[locale],
    sections,
    altPath: locale === 'ga' ? path : `/ga${path}`,
    alternates: { en: path, ga: `/ga${path}` },
    bodyClass: 'page-category',
  };
};

import { combinationsWith } from '#lib/discovery/combinations';
import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { CATEGORY_GLYPHS, rendersNatively } from '#lib/data/popular';
import { comparedTiles, isPictureOnly, toTile } from '#lib/data/make-tiles';
import { describeEmoji, describeEmojiGa } from '#lib/utils/meaning';
import { gaEntryForHex, gaEntryForSlug, allGaEntries } from '#lib/i18n/ga-slugs';
import { dayOf } from '#lib/discovery/days';
import { COLLECTIONS, collectionText } from '#lib/discovery/collections';
import { COMPARISONS, comparisonText } from '#lib/data/comparisons';
import { localeFromParam } from '#lib/i18n/messages';
import stylesByHex from '#lib/data/generated/styles.json';
import { STYLES, type StyleKey } from '#lib/data/styles';
import type { EntryGenerator, PageServerLoad } from './$types';

// Every base (non-variant) emoji gets an EN page, plus the GA smoke slice
// under /ga/ (issue #22). Do not rely on crawling: detail pages in
// unlinked groups would be missed.
export const entries: EntryGenerator = async () => {
  const model = await loadEmojiModel();
  const en = model.emojiEntries
    .filter((e) => !e.isVariant)
    .map((e) => ({ lang: undefined, slug: e.pageSlug }));
  const ga = allGaEntries().map((g) => ({ lang: 'ga' as const, slug: g.slug }));
  return [...en, ...ga];
};

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const model = await loadEmojiModel();

  let gaData: { annotation: string; keywords: string[]; slug: string } | null = null;
  let emoji;
  if (locale === 'ga') {
    const ga = gaEntryForSlug(params.slug);
    if (!ga) {
      error(404, 'Emoji not found');
    }
    gaData = ga;
    emoji = model.emojiEntries.find((e) => !e.isVariant && e.hexcode === ga.hexcode);
  } else {
    emoji = model.emojiEntries.find((e) => !e.isVariant && e.pageSlug === params.slug);
  }

  if (!emoji) {
    error(404, 'Emoji not found');
  }

  // Cross-locale counterpart (hreflang + the header switcher).
  const gaCounterpart = gaData ?? gaEntryForHex(emoji.hexcode);
  const enPath = emoji.detailRoute;
  const gaPath = gaCounterpart ? `/ga/emoji/${gaCounterpart.slug}/` : null;
  const altPath = locale === 'ga' ? enPath : gaPath;
  const alternates = gaPath ? { en: enPath, ga: gaPath } : null;

  // Only this emoji's data and its variants reach the page.
  const variants = model.emojiEntries.filter(
    (v) => v.baseHex === emoji.hexLower && v.hexLower !== emoji.hexLower
  );

  const parentCategory = model.categories.find((c) => c.key === emoji.group);
  const parentSubgroup = parentCategory?.subgroups.find((sg) => sg.key === emoji.subgroup);

  const slim = (v: (typeof variants)[number]) => ({
    emoji: v.emoji,
    hexLower: v.hexLower,
    annotation: v.annotation,
    // The device may lack it, as it does some couples of two skin tones.
    ...(rendersNatively(v) ? {} : { picture: true }),
  });
  const skinToneVariants = variants.filter((v) => v.isSkinToneVariant).map(slim);
  const otherVariants = variants.filter((v) => !v.isSkinToneVariant).map(slim);

  // Related emoji (issue #12): the dataset's precomputed list (same subgroup,
  // then shared keywords; capped at 12), resolved to linkable mini-entries.
  const byHexcode = new Map(model.emojiEntries.map((e) => [e.hexcode, e]));
  const related = (emoji.related || [])
    .map((hex) => byHexcode.get(hex))
    .filter((e): e is NonNullable<typeof e> => e !== undefined && !e.isVariant)
    .map((e) => toTile(e, locale));

  const meaningBase = {
    emoji: emoji.emoji,
    annotation: emoji.annotation,
    group: emoji.group,
    subgroup: emoji.subgroup,
    cldrKeywords: emoji.cldrKeywords,
    tags: emoji.tags,
  };
  const meaning =
    locale === 'ga' && gaData
      ? describeEmojiGa({
          ...meaningBase,
          gaAnnotation: gaData.annotation,
          gaKeywords: gaData.keywords,
        })
      : describeEmoji(meaningBase);

  // Reverse collection links (issue #23): collections containing this
  // emoji, capped at 3.
  const strippedHex = emoji.hexcode.replace(/-FE0F/g, '');
  const inCollections = COLLECTIONS.filter((c) =>
    c.hexcodes.some((h) => h === emoji.hexcode || h === strippedHex)
  )
    .slice(0, 3)
    .map((c) => ({
      slug: c.slug,
      title: collectionText(c, locale).title,
      glyphs: c.hexcodes.slice(0, 4).map((h) => byHexcode.get(h)?.emoji ?? ''),
    }));

  // Reverse comparison links (issue #76): "X or Y?" pages featuring this
  // emoji.
  const inComparisons = COMPARISONS.filter(
    (c) => c.aSlug === emoji.pageSlug || c.bSlug === emoji.pageSlug
  ).map((c) => ({
    slug: c.slug,
    title: comparisonText(c, locale).title,
    ...comparedTiles(c, model.emojiEntries),
  }));

  // Title disambiguation (issue #23): only the FE0F twins (e.g. 1F3F3 vs
  // 1F3F3-FE0F) share annotation AND glyph; everything else is unique once
  // the emoji character is in the title.
  const needsTitleDisambiguation = model.emojiEntries.some(
    (other) =>
      !other.isVariant &&
      other.hexcode !== emoji.hexcode &&
      other.hexcode.replace(/-FE0F/g, '') === strippedHex
  );

  // Styles that draw this emoji in every skin tone it has.
  const drawnIn = (hexcode: string) =>
    (stylesByHex as Record<string, string[]>)[hexcode] ?? ([] as string[]);
  const hasOpenMoji = (hexcode: string) => !!byHexcode.get(hexcode)?.useLocalAsset;
  const stylesOf = (hexcode: string) =>
    (Object.keys(STYLES) as StyleKey[]).filter((style) =>
      style === 'openmoji' ? hasOpenMoji(hexcode) : drawnIn(hexcode).includes(style)
    );
  const tones = variants.filter((v) => v.isSkinToneVariant);
  const tonedStyles = tones.length
    ? stylesOf(emoji.hexcode).filter((s) => tones.every((v) => stylesOf(v.hexcode).includes(s)))
    : [];

  const combinations = combinationsWith(emoji.emoji);
  const day = locale === 'en' && !emoji.isVariant ? dayOf(emoji.emoji) : undefined;

  return {
    ...(combinations.length > 1 ? { combinations } : {}),
    ...(day ? { day } : {}),
    ...(tonedStyles.length ? { tonedStyles } : {}),
    needsTitleDisambiguation,
    inCollections,
    // Omitted when empty: the field serializes into every page's payload,
    // and a constant [] would churn 4,446 unpaired/Irish page hashes in
    // sitemap-dates.json for a section only 27 EN pages render.
    ...(inComparisons.length > 0 ? { inComparisons } : {}),
    emoji: {
      annotation: emoji.annotation,
      emoji: emoji.emoji,
      hexLower: emoji.hexLower,
      hexcode: emoji.hexcode,
      pageSlug: emoji.pageSlug,
      detailRoute: emoji.detailRoute,
      group: emoji.group,
      subgroup: emoji.subgroup,
      noindex: emoji.noindex,
      unicode: emoji.unicode ?? null,
      emojiVersion: emoji.emojiVersion ?? null,
      shortcodes: emoji.shortcodes ?? { github: [], slack: [], discord: [] },
      cldrShortName: emoji.cldrShortName,
      cldrKeywords: emoji.cldrKeywords,
      tags: emoji.tags,
    },
    world: CATEGORY_GLYPHS[emoji.group] ? emoji.group : 'extra',
    native: rendersNatively(emoji),
    pictureOnly: isPictureOnly(emoji.group),
    styles: stylesOf(emoji.hexcode),
    /** The name in the other language, when it differs. */
    otherName: locale === 'ga' ? emoji.annotation : (gaCounterpart?.annotation ?? ''),
    meaning,
    related,
    skinToneVariants,
    otherVariants,
    breadcrumbData: {
      categoryKey: emoji.group,
      categoryRoute:
        locale === 'ga' ? `/ga/${emoji.group}/` : parentCategory?.route || `/${emoji.group}/`,
      subgroupKey: emoji.subgroup,
      subgroupRoute: `${locale === 'ga' ? '/ga' : ''}/${emoji.group}/${
        parentSubgroup ? parentSubgroup.key : emoji.subgroup
      }/`,
    },
    bodyClass: 'page-detail',
    locale,
    altPath,
    alternates,
    gaData,
  };
};

/**
 * Template-generated 1–2 sentence "meaning" copy for emoji detail pages
 * (issue #12), for all but the emoji in data/meanings.ts. Derived from annotation,
 * keywords, group and subgroup, in the site's friendly voice. Per-group
 * variants keep awkward cases (flags, symbols, components) reading naturally.
 */
import { MEANINGS } from '#lib/data/meanings';
import { subgroupName } from '#lib/i18n/taxonomy';

export interface MeaningInput {
  /** Looks up the hand-written meaning, where there is one. */
  emoji?: string;
  annotation: string;
  group: string;
  subgroup: string;
  cldrKeywords: string[];
  tags: string[];
}

function capitalize(value: string): string {
  return value ? value[0].toUpperCase() + value.slice(1) : value;
}

/** Keywords worth saying out loud: not the annotation itself, not single
 *  letters, deduped, lowercase. */
function usefulKeywords(input: MeaningInput, limit: number): string[] {
  const annotationLower = input.annotation.toLowerCase();
  const seen = new Set<string>();
  const picked: string[] = [];
  for (const source of [...input.cldrKeywords, ...input.tags]) {
    const keyword = String(source).toLowerCase().trim();
    if (!keyword || keyword.length < 2) continue;
    if (keyword === annotationLower || annotationLower.includes(keyword)) continue;
    if (seen.has(keyword)) continue;
    seen.add(keyword);
    picked.push(keyword);
    if (picked.length >= limit) break;
  }
  return picked;
}

/** Keywords arrive in lower case; peoples and places keep their capital. */
const PROPER =
  /\b(irish|english|scottish|welsh|british|french|german|italian|spanish|greek|american|mexican|indian|chinese|japanese|korean|thai|asian|african|christmas|easter|halloween|buddhist|christian|muslim|jewish|hindu|islam|ireland|japan|china)\b/g;

function joinNaturally(words: string[]): string {
  const items = words.map((w) => w.replace(PROPER, capitalize));
  if (items.length <= 1) return items[0] || '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

const bare = (s: string) => s.replace(/\uFE0F/g, '');
const WRITTEN = new Map(Object.entries(MEANINGS).map(([emoji, text]) => [bare(emoji), text]));

export function describeEmoji(input: MeaningInput): string {
  const written = WRITTEN.get(bare(input.emoji ?? ''));
  if (written) return written;
  const name = input.annotation;
  const family = subgroupName('en', input.subgroup)
    .toLowerCase()
    .replace(' & ', ' and ')
    .replace('asian', 'Asian');
  const keywords = usefulKeywords(input, 3);

  if (input.group === 'flags') {
    // Flag annotations are place or symbol names ("Ireland", "pirate flag").
    const isNamedFlag = !/\bflags?\b/i.test(name);
    if (isNamedFlag) {
      return `The flag of ${name}. Copy the ${name} flag emoji to show pride, mark a location, or celebrate anything ${name} does well.`;
    }
    return `The ${name} emoji. Copy it to fly a flag in your message — no pole required.`;
  }

  if (input.group === 'symbols') {
    // Avoid "recycling symbol symbol": only append the noun when the
    // annotation doesn't already carry one.
    const noun = /\b(symbol|sign|mark|button|arrow)s?$/i.test(name) ? '' : ' symbol';
    const usage = keywords.length > 0 ? ` Often stands for ${joinNaturally(keywords)}.` : '';
    return `The ${name}${noun}.${usage} Copy it when words alone won't do.`;
  }

  if (input.group === 'component') {
    return `${capitalize(name)} is an emoji component — a building block that combines with other emojis rather than standing alone.`;
  }

  if (input.group.startsWith('extras-')) {
    return `${capitalize(name)} is an OpenMoji extra — a design from the OpenMoji project beyond the standard Unicode set.`;
  }

  if (keywords.length > 0) {
    return `The ${name} emoji, one of the ${family} group. Often used for ${joinNaturally(keywords)}.`;
  }
  return `The ${name} emoji, one of the ${family} group. Copy it with one tap and put it to work.`;
}

/**
 * Detail-page <title>, kept ≤ 60 characters by truncating the annotation
 * gracefully (whole words, ellipsis) rather than letting long names blow the
 * budget. Suffix per issue #12: "emoji — copy, meaning, codes | emoj.ie".
 */
export function detailPageTitle(annotation: string, emojiChar = '', disambiguator = ''): string {
  const suffix = ' emoji — copy, meaning, codes | emoj.ie';
  const budget = 60 - suffix.length;
  let name = annotation;
  if (name.length > budget) {
    const cut = name.slice(0, budget - 1);
    const lastSpace = cut.lastIndexOf(' ');
    name = `${(lastSpace > 10 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
  }
  // The emoji character makes every title unique (issue #23: truncation
  // collides long annotation families) and shows the glyph in the SERP.
  // It is excluded from the length budget — search engines measure pixels
  // and render emoji tiny; the CI title check strips it the same way.
  const char = emojiChar ? ` ${emojiChar}` : '';
  const disambig = disambiguator ? ` (${disambiguator})` : '';
  return `${name}${disambig}${char}${suffix}`;
}

/** Inputs for the GA meaning sentence (issue #24): the Irish annotation
 * and keywords ride alongside the EN taxonomy fields. */
export interface MeaningInputGa extends MeaningInput {
  gaAnnotation: string;
  gaKeywords: string[];
}

function joinNaturallyGa(items: string[]): string {
  if (items.length <= 1) return items[0] || '';
  return `${items.slice(0, -1).join(', ')} agus ${items[items.length - 1]}`;
}

/** GA keywords worth saying: not the annotation itself, deduped. */
function usefulKeywordsGa(input: MeaningInputGa, limit: number): string[] {
  const annotationLower = input.gaAnnotation.toLowerCase();
  const seen = new Set<string>();
  const picked: string[] = [];
  for (const source of input.gaKeywords) {
    const keyword = String(source).toLowerCase().trim();
    if (!keyword || keyword.length < 2) continue;
    if (keyword === annotationLower || annotationLower.includes(keyword)) continue;
    if (seen.has(keyword)) continue;
    seen.add(keyword);
    picked.push(keyword);
    if (picked.length >= limit) break;
  }
  return picked;
}

/**
 * GA meaning copy (issue #24): deliberately simple, grammatically safe
 * template shapes — no initial mutations on data-driven words, no gendered
 * agreement with unknown nouns. ⚠️ Template wording awaits the owner's
 * fluent review (one pass, flagged on the PR).
 */
export function describeEmojiGa(input: MeaningInputGa): string {
  const name = input.gaAnnotation;
  const keywords = usefulKeywordsGa(input, 3);

  if (input.group === 'flags') {
    return `Bratach is ea an emoji "${name}". Cóipeáil í le do bhród a thaispeáint nó áit a cheiliúradh.`;
  }

  if (input.group === 'symbols') {
    const usage =
      keywords.length > 0 ? ` Úsáidtear í le haghaidh ${joinNaturallyGa(keywords)}.` : '';
    return `Siombail is ea "${name}".${usage} Cóipeáil í nuair nach leor focail.`;
  }

  if (input.group === 'component') {
    return `Comhpháirt emoji is ea "${name}" — bloc tógála a úsáidtear in éineacht le emojis eile.`;
  }

  if (input.group.startsWith('extras-')) {
    return `Is dearadh breise ón tionscadal OpenMoji é "${name}", lasmuigh den tacar caighdeánach Unicode.`;
  }

  if (keywords.length > 0) {
    return `An emoji "${name}". Úsáidtear é le haghaidh ${joinNaturallyGa(keywords)}. Cóipeáil le haon tapáil é.`;
  }
  return `An emoji "${name}". Cóipeáil le haon tapáil é agus bain úsáid as.`;
}

/** GA page title, same 60-char budget discipline as EN. */
export function detailPageTitleGa(annotation: string, emojiChar = '', disambiguator = ''): string {
  const suffix = ' emoji — cóipeáil, brí, cóid | emoj.ie';
  const budget = 60 - suffix.length;
  let name = annotation;
  if (name.length > budget) {
    const cut = name.slice(0, budget - 1);
    const lastSpace = cut.lastIndexOf(' ');
    name = `${(lastSpace > 10 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
  }
  const char = emojiChar ? ` ${emojiChar}` : '';
  const disambig = disambiguator ? ` (${disambiguator})` : '';
  return `${name}${disambig}${char}${suffix}`;
}

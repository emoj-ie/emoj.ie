/**
 * Search engine ported from home-search.mjs.
 *
 * Faithful port of the existing 490-line search algorithm to TypeScript.
 * Tokenization, stemming, fuzzy matching, alias expansion, scoring weights
 * are all preserved exactly as-is.
 */

// Explicit .ts extension: this module is imported by the Node-run data
// pipeline (type stripping resolves no extensionless specifiers).
import { normalizeHex } from '../data/slug.ts';
import { POPULAR } from '../data/popular.ts';

/* ---------- Regex constants ---------- */
const DIACRITIC_RE = /\p{Diacritic}/gu;
const TOKEN_SPLIT_RE = /[^a-z0-9]+/g;
const HEX_PART_RE = /^[0-9a-f]{4,6}$/;
const HEX_SEQUENCE_RE = /(?:u\+|0x)?([0-9a-f]{4,6}(?:-[0-9a-f]{4,6})*)/gi;
const EMOJI_QUERY_RE = /\p{Extended_Pictographic}/gu;
const WORD_RE = /[a-z0-9]+/g;
const VOWEL_RE = /[aeiou]/g;

/* ---------- Query aliases ---------- */
const QUERY_ALIASES: Readonly<Record<string, readonly string[]>> = Object.freeze({
  lol: ['laugh', 'joy', 'tears', 'funny', 'rofl', 'lmao', 'haha'],
  lmao: ['laugh', 'joy', 'rofl', 'lol'],
  rofl: ['laugh', 'rolling', 'floor', 'lol'],
  haha: ['laugh', 'joy', 'smile'],
  usa: ['us', 'u.s', 'america', 'american', 'states', 'flag'],
  us: ['usa', 'u.s', 'america', 'american', 'states'],
  uk: ['gb', 'britain', 'british', 'kingdom', 'england', 'flag'],
  gb: ['uk', 'britain', 'british', 'kingdom'],
  poop: ['poo', 'turd', 'shit'],
  poo: ['poop', 'turd'],
  cry: ['sad', 'tears', 'sob'],
  crying: ['cry', 'tears', 'sob'],
  happy: ['smile', 'joy', 'cheerful', 'grin'],
  sad: ['cry', 'tears', 'upset', 'sorrow'],
  love: ['heart', 'romance', 'affection', 'valentine'],
  party: ['celebration', 'birthday', 'confetti', 'tada'],
  money: ['cash', 'bank', 'dollar', 'coin', 'finance'],
  work: ['office', 'business', 'job'],
  weather: ['sun', 'rain', 'cloud', 'snow', 'storm'],
  food: ['meal', 'eat', 'dish', 'snack'],
  drink: ['beverage', 'coffee', 'tea', 'cocktail', 'juice'],
  job: ['work', 'office', 'business', 'career'],
  cat: ['kitty', 'feline'],
  dog: ['puppy', 'canine'],
  plane: ['airplane', 'flight'],
  thumbs: ['thumb', 'hand', 'gesture'],
  smiley: ['smile', 'grin', 'face'],
  smileys: ['smile', 'grin', 'face'],
  ':)': ['smile', 'happy'],
  ':(': ['sad', 'upset'],
  '<3': ['heart', 'love'],
});

/* ---------- Stop words ---------- */
const STOPWORDS = new Set([
  'a',
  'an',
  'and',
  'at',
  'for',
  'from',
  'in',
  'is',
  'of',
  'on',
  'or',
  'the',
  'to',
  'with',
]);

/**
 * A nudge for the emoji people use most, so "heart" leads with ❤️ rather
 * than with whichever name happens to start with the word. Smaller than the
 * gap between an exact name (360) and a name that starts with it (260).
 */
const POPULARITY = new Map(POPULAR.map((glyph, i) => [glyph, 95 - i]));

/* ---------- Interfaces ---------- */
export interface SearchEntry {
  annotation?: string;
  emoji?: string;
  hexLower?: string;
  hexcode?: string;
  group?: string;
  subgroup?: string;
  tags?: string | string[];
  searchIndex?: EntrySearchIndex;
  [key: string]: unknown;
}

export interface EntrySearchIndex {
  annotation: string;
  tags: string;
  group: string;
  subgroup: string;
  hexLower: string;
  hexCompact: string;
  emoji: string;
  annotationTokens: Set<string>;
  tagTokens: Set<string>;
  groupTokens: Set<string>;
  subgroupTokens: Set<string>;
  /** Curated canon concept tokens (`~~`, tag weight, additive). */
  canonTokens: Set<string>;
  /** Rule-derived concept tokens (`~`, half tag weight, additive). */
  conceptTokens: Set<string>;
  searchableTokens: Set<string>;
  searchableText: string;
}

export interface QueryContext {
  rawQuery: string;
  query: string;
  phrase: string;
  primaryTokens: string[];
  weightedTokens: Map<string, number>;
  /** Hyphen-joined n-grams (n=2..4) of consecutive query tokens, so
   *  multi-word concept triggers stored as 'go-raibh-maith-agat' can
   *  match the typed phrase. Checked against canon/concept sets only. */
  phraseTokens: string[];
  emojiChars: string[];
  hexCandidates: string[];
}

/* ---------- Internal helpers ---------- */
function normalizeSearchValue(value = ''): string {
  return String(value).normalize('NFKD').replace(DIACRITIC_RE, '').toLowerCase().trim();
}

function stemToken(token = ''): string {
  const value = String(token);
  if (value.length <= 3) return value;

  if (value.endsWith('ies') && value.length > 4) {
    return `${value.slice(0, -3)}y`;
  }
  if (value.endsWith('ing') && value.length > 5) {
    return value.slice(0, -3);
  }
  if (value.endsWith('ed') && value.length > 4) {
    return value.slice(0, -2);
  }
  if (value.endsWith('es') && value.length > 4) {
    return value.slice(0, -2);
  }
  if (value.endsWith('s') && value.length > 3 && !value.endsWith('ss')) {
    return value.slice(0, -1);
  }

  return value;
}

export function tokenizeSearch(value = '', { minLength = 1 } = {}): string[] {
  return normalizeSearchValue(value)
    .split(TOKEN_SPLIT_RE)
    .map((part) => part.trim())
    .filter((part) => part.length >= minLength);
}

function tokenizeWords(value = ''): string[] {
  return normalizeSearchValue(value).match(WORD_RE) || [];
}

function extractHexCandidates(rawQuery = ''): string[] {
  const normalized = normalizeSearchValue(rawQuery).replace(/\s+/g, '');
  const matches = new Set<string>();

  for (const token of normalized.match(HEX_SEQUENCE_RE) || []) {
    let value = token.replace(/^u\+|^0x/i, '');
    value = value.replace(/_/g, '-');
    if (!value.includes('-') && value.length > 6 && value.length % 2 === 0) {
      const chunks = value.match(/.{1,4}/g) || [];
      if (chunks.every((chunk) => HEX_PART_RE.test(chunk))) {
        matches.add(chunks.join('-'));
      }
    }

    const parts = value.split('-');
    if (parts.length > 0 && parts.every((part) => HEX_PART_RE.test(part))) {
      matches.add(parts.join('-'));
    }
  }

  for (const token of tokenizeSearch(rawQuery, { minLength: 4 })) {
    const compact = token.replace(/^u\+|^0x/i, '').replace(/_/g, '-');
    if (compact.split('-').every((part) => HEX_PART_RE.test(part))) {
      matches.add(compact);
    }
  }

  return [...matches].map((value) => normalizeHex(value));
}

function buildWeightedQueryTokens(_query: string, queryTokens: string[]): Map<string, number> {
  const weighted = new Map<string, number>();

  const addWeight = (token: string, weight: number): void => {
    if (!token) return;
    const existing = weighted.get(token) || 0;
    if (weight > existing) {
      weighted.set(token, weight);
    }
  };

  for (const token of queryTokens) {
    addWeight(token, 1);
    const stemmed = stemToken(token);
    if (stemmed !== token) {
      addWeight(stemmed, 0.86);
    }
  }

  for (const token of queryTokens) {
    const aliases = Object.hasOwn(QUERY_ALIASES, token) ? QUERY_ALIASES[token] : [];
    for (const alias of aliases) {
      for (const aliasToken of tokenizeWords(alias)) {
        addWeight(aliasToken, 0.64);
        const stemmed = stemToken(aliasToken);
        if (stemmed !== aliasToken) {
          addWeight(stemmed, 0.58);
        }
      }
    }
  }

  return weighted;
}

function getEditDistanceThreshold(token: string): number {
  if (token.length >= 8) return 2;
  if (token.length >= 4) return 1;
  return 0;
}

function withinDistance(source: string, target: string, maxDistance = 1): boolean {
  const a = String(source || '');
  const b = String(target || '');

  if (!a || !b) return false;
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > maxDistance) return false;

  if (maxDistance >= 1 && a.length === b.length && a.length >= 2) {
    let mismatchIndex = -1;
    let mismatchCount = 0;
    for (let index = 0; index < a.length; index += 1) {
      if (a[index] === b[index]) continue;
      mismatchCount += 1;
      if (mismatchIndex === -1) {
        mismatchIndex = index;
      } else if (mismatchCount > 2) {
        break;
      }
    }
    if (
      mismatchCount === 2 &&
      mismatchIndex >= 0 &&
      mismatchIndex + 1 < a.length &&
      a[mismatchIndex] === b[mismatchIndex + 1] &&
      a[mismatchIndex + 1] === b[mismatchIndex]
    ) {
      const tailIndex = mismatchIndex + 2;
      if (a.slice(tailIndex) === b.slice(tailIndex)) {
        return true;
      }
    }
  }

  const rows = a.length + 1;
  const cols = b.length + 1;
  const matrix = Array.from({ length: rows }, () => Array(cols).fill(0) as number[]);

  for (let row = 0; row < rows; row += 1) matrix[row][0] = row;
  for (let col = 0; col < cols; col += 1) matrix[0][col] = col;

  for (let row = 1; row < rows; row += 1) {
    let rowMin = Number.POSITIVE_INFINITY;
    for (let col = 1; col < cols; col += 1) {
      const cost = a[row - 1] === b[col - 1] ? 0 : 1;
      matrix[row][col] = Math.min(
        matrix[row - 1][col] + 1,
        matrix[row][col - 1] + 1,
        matrix[row - 1][col - 1] + cost
      );
      rowMin = Math.min(rowMin, matrix[row][col]);
    }
    if (rowMin > maxDistance) return false;
  }

  return matrix[rows - 1][cols - 1] <= maxDistance;
}

function hasWordBoundaryMatch(haystack: string, phrase: string): boolean {
  if (!haystack || !phrase) return false;
  const source = ` ${haystack} `;
  const needle = ` ${phrase} `;
  return source.includes(needle);
}

/** True for tokens worth indexing as tag-tier tokens: longer than one
 * character and not a stop word. Shared with the build-time indexer so the
 * committed index and the runtime agree on what is searchable. */
export function isIndexableToken(token: string): boolean {
  return token.length > 1 && !STOPWORDS.has(token);
}

function cleanTagTokens(tags: string): string[] {
  return tokenizeSearch(tags, { minLength: 1 }).filter(isIndexableToken);
}

function buildPrefixedSet(tokens: string[]): Set<string> {
  const set = new Set(tokens);
  for (const token of tokens) {
    const stemmed = stemToken(token);
    if (stemmed && stemmed !== token) {
      set.add(stemmed);
    }
  }
  return set;
}

function findPrefixToken(token: string, tokenSet: Set<string>, minLength = 3): boolean {
  if (token.length < minLength) return false;
  for (const candidate of tokenSet) {
    if (candidate.startsWith(token)) {
      return true;
    }
  }
  return false;
}

function findFuzzyToken(token: string, tokenSet: Set<string>): boolean {
  const threshold = getEditDistanceThreshold(token);
  if (threshold === 0) return false;

  for (const candidate of tokenSet) {
    if (!candidate || candidate[0] !== token[0]) continue;
    if (Math.abs(candidate.length - token.length) > threshold) continue;
    if (withinDistance(candidate, token, threshold)) {
      return true;
    }
  }
  return false;
}

function stripVowels(token = ''): string {
  return String(token).replace(VOWEL_RE, '');
}

function findVowelDropToken(token: string, tokenSet: Set<string>): boolean {
  if (token.length < 4) return false;
  const tokenSignature = stripVowels(token);
  if (tokenSignature.length < 3) return false;

  for (const candidate of tokenSet) {
    if (!candidate || candidate[0] !== token[0]) continue;
    if (Math.abs(candidate.length - token.length) > 3) continue;
    if (stripVowels(candidate) === tokenSignature) {
      return true;
    }
  }

  return false;
}

/* ---------- Public API ---------- */

export function buildEntrySearchIndex(entry: SearchEntry): EntrySearchIndex {
  const annotation = normalizeSearchValue(entry.annotation || '');
  // `~word` markers are concept-expansion tokens: split them out before
  // normalization (which would strip the marker and promote them to full
  // tag weight). They stay out of searchableText/searchableTokens too.
  const rawTags = Array.isArray(entry.tags) ? entry.tags.join(' ') : String(entry.tags || '');
  const canonWords: string[] = [];
  const conceptWords: string[] = [];
  const plainTagParts: string[] = [];
  for (const part of rawTags.split(/\s+/)) {
    if (part.startsWith('~~')) {
      const word = normalizeSearchValue(part.slice(2));
      if (word) canonWords.push(word);
    } else if (part.startsWith('~')) {
      const word = normalizeSearchValue(part.slice(1));
      if (word) conceptWords.push(word);
    } else if (part) {
      plainTagParts.push(part);
    }
  }
  const tags = normalizeSearchValue(plainTagParts.join(' '));
  const group = normalizeSearchValue(entry.group || '');
  const subgroup = normalizeSearchValue(entry.subgroup || '');
  const hexLower = normalizeHex(entry.hexLower || entry.hexcode || '');
  const emoji = String(entry.emoji || '');

  const annotationTokens = buildPrefixedSet(tokenizeSearch(annotation, { minLength: 1 }));
  const tagTokens = buildPrefixedSet(cleanTagTokens(tags));
  const canonTokens = buildPrefixedSet(canonWords);
  const conceptTokens = buildPrefixedSet(conceptWords);
  const groupTokens = buildPrefixedSet(tokenizeSearch(group, { minLength: 1 }));
  const subgroupTokens = buildPrefixedSet(tokenizeSearch(subgroup, { minLength: 1 }));
  const hexTokens = new Set(
    [hexLower, hexLower.replace(/-/g, ''), ...tokenizeSearch(hexLower, { minLength: 1 })].filter(
      Boolean
    )
  );

  const searchableTokens = new Set([
    ...annotationTokens,
    ...tagTokens,
    ...groupTokens,
    ...subgroupTokens,
    ...hexTokens,
  ]);

  return {
    annotation,
    tags,
    group,
    subgroup,
    hexLower,
    hexCompact: hexLower.replace(/-/g, ''),
    emoji,
    annotationTokens,
    tagTokens,
    groupTokens,
    subgroupTokens,
    canonTokens,
    conceptTokens,
    searchableTokens,
    searchableText: [annotation, tags, group, subgroup, hexLower].filter(Boolean).join(' '),
  };
}

export function buildQueryContext(rawQuery = ''): QueryContext {
  const query = normalizeSearchValue(rawQuery);
  const queryTokens = tokenizeSearch(query, { minLength: 1 }).slice(0, 8);
  const primaryTokens = queryTokens.filter((token) => token.length > 1 && !STOPWORDS.has(token));
  const weightedTokens = buildWeightedQueryTokens(query, primaryTokens);
  const phrase = primaryTokens.join(' ');
  // Built from unfiltered tokens: stopword removal would break phrases
  // like "go raibh maith agat".
  const phraseTokens: string[] = [];
  for (let n = 2; n <= Math.min(4, queryTokens.length); n += 1) {
    for (let i = 0; i + n <= queryTokens.length; i += 1) {
      phraseTokens.push(queryTokens.slice(i, i + n).join('-'));
    }
  }

  return {
    rawQuery,
    query,
    phrase,
    primaryTokens,
    weightedTokens,
    phraseTokens,
    emojiChars: [...new Set(String(rawQuery).match(EMOJI_QUERY_RE) || [])],
    hexCandidates: extractHexCandidates(rawQuery),
  };
}

export function scoreEntryAgainstQuery(entry: SearchEntry, queryContext: QueryContext): number {
  const index = entry.searchIndex || buildEntrySearchIndex(entry);
  const { query, phrase, primaryTokens, weightedTokens, emojiChars, hexCandidates } = queryContext;

  if (!query) return 0;

  let score = 0;
  let directTokenMatches = 0;
  let fuzzyMatches = 0;
  const allowTwoCharPrefix =
    primaryTokens.length === 1 && primaryTokens[0].length === 2 && query.length === 2;

  if (emojiChars.length > 0) {
    if (emojiChars.includes(index.emoji)) {
      score += 760;
    } else {
      return 0;
    }
  }

  if (hexCandidates.length > 0) {
    if (hexCandidates.includes(index.hexLower) || hexCandidates.includes(index.hexCompact)) {
      score += 620;
    } else if (hexCandidates.some((candidate) => index.hexLower.startsWith(candidate))) {
      score += 320;
    }
  }

  if (query.length >= 2) {
    if (index.annotation === query) {
      score += 360;
    } else if (index.annotation.startsWith(`${query} `) || index.annotation === query) {
      score += 260;
    } else if (hasWordBoundaryMatch(index.annotation, query)) {
      score += 180;
    }
  }

  if (phrase && phrase.length >= 4) {
    if (hasWordBoundaryMatch(index.annotation, phrase)) {
      score += 150;
    } else if (hasWordBoundaryMatch(index.tags, phrase)) {
      score += 120;
    } else if (hasWordBoundaryMatch(index.searchableText, phrase)) {
      score += 70;
    }
  }

  for (const [token, weight] of weightedTokens.entries()) {
    if (!token || token.length === 1) continue;
    let matched = false;

    if (index.annotationTokens.has(token)) {
      score += 98 * weight;
      matched = true;
    } else if (index.tagTokens.has(token)) {
      score += 86 * weight;
      matched = true;
    } else if (index.subgroupTokens.has(token)) {
      score += 52 * weight;
      matched = true;
    } else if (index.groupTokens.has(token)) {
      score += 46 * weight;
      matched = true;
    } else if (index.searchableTokens.has(token)) {
      score += 38 * weight;
      matched = true;
    } else if (findPrefixToken(token, index.annotationTokens, allowTwoCharPrefix ? 2 : 3)) {
      score += 34 * weight;
      matched = true;
    } else if (findPrefixToken(token, index.tagTokens, allowTwoCharPrefix ? 2 : 3)) {
      score += 28 * weight;
      matched = true;
    } else if (
      findFuzzyToken(token, index.annotationTokens) ||
      findFuzzyToken(token, index.tagTokens)
    ) {
      score += 18 * weight;
      matched = true;
      fuzzyMatches += 1;
    } else if (
      findVowelDropToken(token, index.annotationTokens) ||
      findVowelDropToken(token, index.tagTokens)
    ) {
      score += 14 * weight;
      matched = true;
      fuzzyMatches += 1;
    }

    // Concept expansion (issue #18), additive so curated canon members
    // rise within a crowd of direct matches while rule-derived
    // concept-only matches stay below direct ones.
    if (index.canonTokens.has(token)) {
      // Canon = author-asserted "this IS what that query means": one tier
      // below an exact-annotation match (360), above keyword/alias crowds.
      score += 260 * weight;
      matched = true;
    } else if (index.conceptTokens.has(token)) {
      score += 43 * weight;
      matched = true;
    }

    if (matched && primaryTokens.includes(token)) {
      directTokenMatches += 1;
    }
  }

  // Multi-word concept triggers ('go-raibh-maith-agat'): matched against
  // phrase n-grams only, outside the per-token math above so an unmatched
  // n-gram never counts as a missing query token.
  for (const phraseToken of queryContext.phraseTokens) {
    if (index.canonTokens.has(phraseToken)) {
      score += 260;
    } else if (index.conceptTokens.has(phraseToken)) {
      score += 43;
    }
  }

  if (primaryTokens.length > 0) {
    if (directTokenMatches === primaryTokens.length) {
      score += 84;
    } else if (directTokenMatches > 0) {
      score += directTokenMatches * 12;
      score -= (primaryTokens.length - directTokenMatches) * 18;
    } else {
      const aliasOnlyThreshold = query.length <= 3 ? 120 : 90;
      if (score < aliasOnlyThreshold) {
        return 0;
      }
    }
  }

  // Names only: a popular emoji that merely shares a keyword must not push
  // out the ones chosen for it (concepts.ts).
  if (primaryTokens.some((token) => index.annotationTokens.has(token))) {
    score += POPULARITY.get(index.emoji) ?? 0;
  }

  if (query.length <= 3 && score < 72 && hexCandidates.length === 0 && emojiChars.length === 0) {
    return 0;
  }

  if (fuzzyMatches > 0 && score < 48) {
    return 0;
  }

  if (index.group === 'extras-openmoji') {
    // Pictures that cannot be copied never lead over an emoji that can.
    score *= 0.4;
  } else if (index.group.startsWith('extras-')) {
    score -= 8;
  }

  return Math.round(score);
}

const bareGlyph = (value: unknown) => String(value ?? '').replace(/\uFE0F/g, '');

/** Pairs whose toned form is spelled out as two people or two hands. */
const PAIRS: Record<string, string> = {
  '🫱\u200d🫲': '🤝',
  '👩\u200d🤝\u200d👩': '👭',
  '👩\u200d🤝\u200d👨': '👫',
  '👨\u200d🤝\u200d👨': '👬',
  '🧑\u200d❤\u200d🧑': '💑',
  '🧑\u200d❤\u200d💋\u200d🧑': '💏',
  '🧑\u200d🐰\u200d🧑': '👯',
  '🧑\u200d🫯\u200d🧑': '🤼',
  '👩\u200d🐰\u200d👩': '👯\u200d♀',
  '👩\u200d🫯\u200d👩': '🤼\u200d♀',
  '👨\u200d🐰\u200d👨': '👯\u200d♂',
  '👨\u200d🫯\u200d👨': '🤼\u200d♂',
};

/**
 * Emoji typed or pasted into the box, usually to find out what they mean.
 * Only plain versions have a page, so each is tried as it is, then without
 * its skin tones, direction, gender and finally as any person.
 */
function pastedGlyphs(rawQuery: string): string[][] {
  if (!/[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u.test(rawQuery)) return [];
  return [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(rawQuery)]
    .filter(({ segment }) => !/^[\p{L}\p{N}\s]$/u.test(segment))
    .map(({ segment }) => {
      const plain = bareGlyph(segment).replace(/\p{Emoji_Modifier}/gu, '');
      const facing = plain.replace(/\u200d➡$/u, '');
      const anyone = facing.replace(/\u200d[♀♂]/gu, '');
      return [segment, plain, PAIRS[plain], facing, anyone, anyone.replace(/^[👨👩]/u, '🧑')];
    });
}

/** The written answer for the query, or for the longest phrase inside it. */
function answerFor(query: string, answers: Record<string, string[]>): string[] {
  // Emoticons are all punctuation, so they are looked up before it goes.
  if (Object.hasOwn(answers, query)) return answers[query];
  const words = query
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .split(/\s+/);
  for (let size = words.length; size >= Math.min(2, words.length); size -= 1) {
    for (let at = 0; at + size <= words.length; at += 1) {
      const key = words.slice(at, at + size).join(' ');
      if (Object.hasOwn(answers, key)) return answers[key];
    }
  }
  return [];
}

const glyphMaps = new WeakMap<SearchEntry[], Map<string, SearchEntry>>();

function glyphMap(entries: SearchEntry[]): Map<string, SearchEntry> {
  let map = glyphMaps.get(entries);
  if (!map) {
    map = new Map();
    for (const entry of entries) {
      const glyph = bareGlyph(entry.emoji);
      // 🏳️ is also the name of a picture; the one that can be copied wins.
      if (!map.has(glyph) || entry.group !== 'extras-openmoji') map.set(glyph, entry);
    }
    glyphMaps.set(entries, map);
  }
  return map;
}

/** What goes first whatever the ranking says: pasted emoji, then answers. */
export function leadingEntries(
  entries: SearchEntry[],
  rawQuery: string,
  answers: Record<string, string[]> = {}
): SearchEntry[] {
  const written = answerFor(normalizeSearchValue(rawQuery), answers);
  const wanted = [...pastedGlyphs(rawQuery), ...written.map((glyph) => [glyph])];
  if (!wanted.length) return [];
  const byGlyph = glyphMap(entries);
  return wanted.flatMap((forms) => {
    const found = forms.find((glyph) => glyph && byGlyph.has(bareGlyph(glyph)));
    return found ? [byGlyph.get(bareGlyph(found))!] : [];
  });
}

/** `answers`: written-down best results for common words (see answers.ts). */
export function filterAndRankEntries(
  entries: SearchEntry[],
  rawQuery: string,
  answers: Record<string, string[]> = {}
): SearchEntry[] {
  const queryContext = buildQueryContext(rawQuery);
  const { query } = queryContext;

  if (!query) {
    return entries;
  }

  const scored: { entry: SearchEntry; score: number }[] = [];
  for (const entry of entries) {
    const score = scoreEntryAgainstQuery(entry, queryContext);
    if (score <= 0) continue;
    scored.push({ entry, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return String(a.entry.annotation || '').localeCompare(String(b.entry.annotation || ''), 'en', {
      sensitivity: 'base',
    });
  });

  const ranked = scored.map((row) => row.entry);
  const lead = new Set(leadingEntries(entries, rawQuery, answers));
  if (!lead.size) return ranked;
  return [...lead, ...ranked.filter((entry) => !lead.has(entry))];
}

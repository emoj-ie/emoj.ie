import { loadEmojiModel } from '#lib/data/load-emoji';
import { toTile } from '#lib/data/make-tiles';
import { emojiDays, movingDays, type Day } from '#lib/discovery/days';
import { plain } from '#lib/discovery/eotd';
import type { Meaning } from '#lib/discovery/meaning-sets';
import type { PageServerLoad } from './$types';

export const prerender = true;

const inWords = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-IE', { timeZone: 'UTC', ...options }).format(new Date(date));

/** In English only: the reasons are not in Irish. */
export const load: PageServerLoad = async () => {
  const { emojiEntries } = await loadEmojiModel();
  const byEmoji = new Map(emojiEntries.map((e) => [plain(e.emoji), e]));
  const item = ([emoji, meaning]: Day, when: string): Meaning => ({
    tile: toTile(byEmoji.get(plain(emoji))!, 'en'),
    meaning,
    when,
  });

  const months: { name: string; items: Meaning[] }[] = [];
  const days = emojiDays();
  for (const date of Object.keys(days)
    .filter((d) => d.length === 5)
    .sort()) {
    // A leap year, so 29 February is a date too.
    const full = `2028-${date}`;
    const name = inWords(full, { month: 'long' });
    if (months.at(-1)?.name !== name) months.push({ name, items: [] });
    months.at(-1)!.items.push(item(days[date], inWords(full, { day: 'numeric', month: 'long' })));
  }

  return {
    locale: 'en' as const,
    months,
    // Listed for the next two years; known for as long as the homepage knows.
    moving: movingDays().map(({ day, dates }) => ({
      ...item(
        day,
        dates
          .filter((d) => /^202[78]/.test(d))
          .map((d) => inWords(d, { dateStyle: 'long' }))
          .join(' and ')
      ),
      dates,
    })),
    bodyClass: 'page-category',
  };
};

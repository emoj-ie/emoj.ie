import { expect, it } from 'vitest';
import { load } from '../../../routes/emoji-of-the-day/+page.server';
import { emojiDays } from '../days';

it('the page and the homepage agree on every day that moves', async () => {
  const data = (await load({} as never)) as {
    moving: { meaning: string; dates: string[] }[];
  };
  const onPage = data.moving.flatMap((m) => m.dates.map((d) => [d, m.meaning])).sort();
  const onHome = Object.entries(emojiDays())
    .filter(([date]) => date.length > 5)
    .map(([date, [, reason]]) => [date, reason])
    .sort();
  expect(onPage).toEqual(onHome);
  expect(onPage).toContainEqual(['2029-04-01', 'Easter Sunday']);
});

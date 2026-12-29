import { json } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { THEMES } from '#lib/discovery/combinations';
import { MESSAGE_THEMES } from '#lib/discovery/messages';

export const prerender = true;

/** What the service worker saves once the site is on a home screen: the
 * pages people come back to, as data, which is all the app needs of them. */
export async function GET() {
  const { categories } = await loadEmojiModel();
  const pages = [
    '/',
    '/categories/',
    ...categories.filter((c) => !c.noindex && !c.key.startsWith('extras-')).map((c) => c.route),
    '/favourites/',
    '/combine/',
    '/emoji-messages/',
    ...MESSAGE_THEMES.map((m) => `/emoji-messages/${m.slug}/`),
    '/emoji-combinations/',
    ...THEMES.map((c) => `/emoji-combinations/${c.slug}/`),
    '/text-faces/',
    '/text-symbols/',
  ];
  const files = (root: string, index: string) => [
    `${root}/`,
    index,
    ...pages.map((page) => `${root}${page}__data.json`),
  ];
  return json({
    en: files('', '/search-index.json'),
    ga: files('/ga', '/search-index.ga.json'),
  });
}

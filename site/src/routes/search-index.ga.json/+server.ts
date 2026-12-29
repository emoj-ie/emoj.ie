import { searchMessages, themeAnswers } from '#lib/discovery/search-messages';
import { serveSearchIndex } from '#lib/search/serve-index';

export const prerender = true;

export async function GET() {
  return serveSearchIndex('search-index.ga.json', searchMessages('ga'), themeAnswers);
}

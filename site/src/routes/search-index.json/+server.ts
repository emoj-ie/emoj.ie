import { ANSWERS } from '#lib/search/answers';
import { serveSearchIndex } from '#lib/search/serve-index';

export const prerender = true;

export async function GET() {
  return serveSearchIndex('search-index.json', ANSWERS);
}

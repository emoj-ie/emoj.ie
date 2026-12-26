import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = ({ params }) => {
  // The licensing page is EN-only; without this guard the 404.html SPA
  // fallback lets the client router render the English page under
  // /ga/about/licensing/ even though it is never prerendered.
  if (params.lang) {
    error(404, 'Not available as Gaeilge');
  }
  return {};
};

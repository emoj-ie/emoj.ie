import { loadEmojiModel } from '#lib/data/load-emoji';
import { json } from '@sveltejs/kit';

export const prerender = true;

/** hex → the code chat apps know, for visitors who copy in that format.
 * GitHub's comes first, as on the emoji's own page. */
export async function GET() {
  const { emojiEntries } = await loadEmojiModel();
  const codes: Record<string, string> = {};
  for (const { hexLower, isSkinToneVariant, shortcodes } of emojiEntries) {
    const code = shortcodes?.github[0] ?? shortcodes?.slack[0] ?? shortcodes?.discord[0];
    if (code && !isSkinToneVariant) codes[hexLower] = code;
  }
  return json(codes);
}

import { json } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import stylesByHex from '#lib/data/generated/styles.json';
import { STYLES } from '#lib/data/styles';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => Object.keys(STYLES).map((style) => ({ style }));

/** Which emoji a style has a picture for. Only asked for once one is chosen. */
export const GET: RequestHandler = async ({ params }) => {
  if (params.style === 'openmoji') {
    const { emojiEntries } = await loadEmojiModel();
    return json(
      emojiEntries
        .filter((e) => e.useLocalAsset && (!e.isVariant || e.isSkinToneVariant))
        .map((e) => e.hexcode)
    );
  }
  return json(
    Object.entries(stylesByHex as Record<string, string[]>)
      .filter(([, styles]) => styles.includes(params.style))
      .map(([hex]) => hex)
  );
};

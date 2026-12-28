import { describe, expect, it } from 'vitest';
import { loadEmojiModel } from '../load-emoji';
import { CATEGORY_GLYPHS, POPULAR, findByGlyph, rendersNatively } from '../popular';

describe('popular emoji', () => {
  it('are 60 unique base emoji that every device font can draw', async () => {
    const { emojiEntries } = await loadEmojiModel();
    expect(new Set(POPULAR).size).toBe(60);
    for (const glyph of POPULAR) {
      const entry = findByGlyph(emojiEntries, glyph);
      expect(entry, glyph).toBeDefined();
      expect(rendersNatively(entry!), glyph).toBe(true);
    }
  });

  it('cover each browsable category with a glyph from that category', async () => {
    const { emojiEntries } = await loadEmojiModel();
    for (const [key, glyph] of Object.entries(CATEGORY_GLYPHS)) {
      expect(findByGlyph(emojiEntries, glyph)?.group, glyph).toBe(key);
    }
  });
});

describe('rendersNatively', () => {
  it('keeps artwork for flags, new emoji and OpenMoji extras', () => {
    expect(rendersNatively({ group: 'smileys-emotion', emojiVersion: '15.0' })).toBe(true);
    expect(rendersNatively({ group: 'smileys-emotion', emojiVersion: '15.1' })).toBe(false);
    expect(rendersNatively({ group: 'flags', emojiVersion: '2.0' })).toBe(false);
    expect(rendersNatively({ group: 'extras-openmoji', emojiVersion: undefined })).toBe(false);
  });
});

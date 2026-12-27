import { describe, it, expect } from 'vitest';
import { glyphFromHex } from '../glyph';

const hexes = (text: string) => [...text].map((c) => c.codePointAt(0)!.toString(16)).join('-');

describe('glyphFromHex', () => {
  it.each([
    ['2618', '2618-fe0f'],
    ['1f3cb', '1f3cb-fe0f'],
    ['1f600', '1f600'],
    ['1f469-200d-2764-fe0f-200d-1f468', '1f469-200d-2764-fe0f-200d-1f468'],
    ['1f44d-1f3fd', '1f44d-1f3fd'],
  ])('%s prints as %s', (hex, want) => expect(hexes(glyphFromHex(hex))).toBe(want));
});

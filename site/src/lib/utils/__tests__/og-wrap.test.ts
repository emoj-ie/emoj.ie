import { describe, expect, it } from 'vitest';
import { wrapAnnotation } from '../../../../scripts/build-og-images.mjs';

describe('wrapAnnotation', () => {
  it('keeps short names on one line', () => {
    expect(wrapAnnotation('fire')).toEqual(['fire']);
  });

  it('wraps at ~20 chars per line', () => {
    const lines = wrapAnnotation('face with open eyes and hand over mouth');
    expect(lines.length).toBeLessThanOrEqual(3);
    for (const line of lines) {
      expect(line.length).toBeLessThanOrEqual(21);
    }
  });

  it('ellipsizes beyond 3 lines', () => {
    const lines = wrapAnnotation(
      'extremely long annotation that cannot possibly fit on three lines of twenty characters each no way'
    );
    expect(lines.length).toBe(3);
    expect(lines[2].endsWith('…')).toBe(true);
  });

  it('never breaks a word longer than the limit', () => {
    const lines = wrapAnnotation('anticlockwise triangle-headed arrow');
    expect(lines.join(' ').replace('…', '')).toContain('anticlockwise');
  });
});

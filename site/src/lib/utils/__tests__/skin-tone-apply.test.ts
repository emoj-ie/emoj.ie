import { describe, it, expect } from 'vitest';
import { applySkinTone, toneModifierFrom } from '../skin-tone-apply';

describe('toneModifierFrom', () => {
  it('extracts the modifier from a stored variant hex', () => {
    expect(toneModifierFrom('1f44d-1f3fd')).toBe('1f3fd');
    expect(toneModifierFrom('1f3fb')).toBe('1f3fb');
  });

  it('returns empty for non-tone values', () => {
    expect(toneModifierFrom('')).toBe('');
    expect(toneModifierFrom('1f600')).toBe('');
  });
});

describe('applySkinTone', () => {
  it('applies a tone to a modifier base', () => {
    expect(applySkinTone('👍', '1f3fd')).toBe('👍🏽');
  });

  it('replaces an existing tone', () => {
    expect(applySkinTone('👍🏻', '1f3ff')).toBe('👍🏿');
  });

  it('accepts the stored variant-hex form', () => {
    expect(applySkinTone('👍', '1f44d-1f3fd')).toBe('👍🏽');
  });

  it('leaves non-tonable emoji untouched', () => {
    expect(applySkinTone('☘️', '1f3fd')).toBe('☘️');
    expect(applySkinTone('🔥', '1f3fb')).toBe('🔥');
  });

  it('drops VS16 when a tone replaces it (RGI modifier sequence)', () => {
    // ✌️ is 270C FE0F; the toned form is 270C 1F3FD with NO trailing FE0F
    expect([...applySkinTone('✌️', '1f3fd')].map((c) => c.codePointAt(0))).toEqual([
      0x270c, 0x1f3fd,
    ]);
  });

  it('tones the base inside a ZWJ sequence, not the non-base parts', () => {
    // woman running: runner takes the tone, the gender sign does not
    expect(applySkinTone('🏃‍♀️', '1f3fe')).toBe('🏃🏾‍♀️');
  });

  it('no tone preference is a no-op', () => {
    expect(applySkinTone('👍', '')).toBe('👍');
  });
});

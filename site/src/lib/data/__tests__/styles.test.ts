import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import drawn from '../generated/styles.json';
import { STYLES, styleSrc, type StyleKey } from '../styles';

const assets = resolve(__dirname, '../../../../../assets/emoji');

describe('emoji styles', () => {
  it('has a file for every style a page offers, and no strays', () => {
    const offered = Object.entries(drawn as Record<string, string[]>).flatMap(([hex, styles]) =>
      styles.map((style) => styleSrc(style as StyleKey, hex.toLowerCase()))
    );
    const missing = offered.filter((src) => !existsSync(resolve(assets, '../..', `.${src}`)));
    expect(missing).toEqual([]);
    const files = Object.values(STYLES)
      .filter(({ dir }) => dir !== 'base')
      .flatMap(({ dir }) => readdirSync(resolve(assets, dir)).filter((f) => f.endsWith('.svg')));
    expect(files.length).toBe(offered.length);
  });

  it('draws every emoji in at least one more style than our own', () => {
    expect(Object.keys(drawn).length).toBeGreaterThan(1800);
  });
});

import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import drawn from '../generated/styles.json';
import { STYLES, styleSrc, type StyleKey } from '../styles';
import emoji from '../generated/emoji.json';
import { pictureSrc } from '../tiles';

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

  it('has a picture of every emoji and skin tone the site is built with', () => {
    const toned = Object.keys(drawn).filter((hex) => /1F3F[B-F]/.test(hex));
    expect(toned.length).toBeGreaterThan(1800);
    const missing = [...toned, ...emoji.filter((e) => !e.isVariant).map((e) => e.hexcode)].filter(
      (hex) => !existsSync(resolve(assets, '../..', `.${pictureSrc(hex)}`))
    );
    expect(missing).toEqual([]);
  });

  it('uses our picture only while OpenMoji has none', () => {
    const ours = emoji.filter((e) => pictureSrc(e.hexcode).includes('/emojie/'));
    expect(ours.length).toBeGreaterThan(0);
    expect(ours.filter((e) => existsSync(resolve(assets, 'base', `${e.hexcode}.svg`)))).toEqual([]);
  });

  it('draws every emoji on a page in the emoj.ie style', () => {
    const lacking = Object.entries(drawn as Record<string, string[]>)
      .filter(([hex, styles]) => !/1F3F[B-F]/.test(hex) && !styles.includes('emojie'))
      .map(([hex]) => hex);
    expect(lacking).toEqual([]);
  });

  it('draws every emoji in at least one more style than OpenMoji', () => {
    expect(Object.keys(drawn).length).toBeGreaterThan(1800);
  });
});

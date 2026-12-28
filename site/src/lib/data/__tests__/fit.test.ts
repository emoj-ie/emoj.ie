import { describe, expect, it } from 'vitest';
import { COLUMNS, fitStyle, flow } from '../fit';

describe('fitStyle', () => {
  // The promise of the mosaic: at every column count, with or without the
  // arrow tile, the last row is full. The label absorbs the difference.
  it.each([true, false])('closes every row for 1 to 300 items (arrow: %s)', (allowArrow) => {
    for (let count = 1; count <= 300; count += 1) {
      const { style, arrow } = fitStyle(count, allowArrow);
      const areas = [...style.matchAll(/span (\d+)\s*\/\s*span (\d+)/g)];
      expect(areas).toHaveLength(COLUMNS.length);
      COLUMNS.forEach((columns, band) => {
        const [, rows, cols] = areas[band].map(Number);
        const extra = new RegExp(`\\ba${band}\\b`).test(arrow) ? 1 : 0;
        expect(cols).toBeLessThanOrEqual(columns);
        const grown = Number(style.match(new RegExp(`--e${band}:span (\\d+)`))?.[1] ?? 1) - 1;
        expect(
          (rows * cols + count + extra + grown) % columns,
          `${count} items, ${columns} wide`
        ).toBe(0);
      });
    }
  });
});

describe('flow', () => {
  it('fills every row and never splits a heading, whatever the numbers', () => {
    const check = (counts: number[]) => {
      const { widths, end } = flow(counts);
      expect(widths, `${counts}`).toHaveLength(counts.length);
      let at = 0;
      counts.forEach((count, i) => {
        expect(widths[i], `${counts}`).toBeGreaterThan(2);
        expect(at + widths[i], `${counts}`).toBeLessThanOrEqual(16);
        at = (at + widths[i] + count) % 16;
      });
      expect((at + end) % 16, `${counts}`).toBe(0);
      expect(end === 0 || end > 2, `${counts}`).toBe(true);
    };
    for (let a = 1; a <= 32; a += 1) {
      check([a]);
      for (let b = 1; b <= 32; b += 1) {
        check([a, b]);
        check([14, a, 3, b, 1]);
      }
    }
  });
});

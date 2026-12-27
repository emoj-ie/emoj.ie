import { describe, expect, it } from 'vitest';
import { COLUMNS, fitStyle } from '../fit';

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

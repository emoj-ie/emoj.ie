/**
 * Closing the rows. A mosaic is a grid of emoji with a word tile set into
 * it; the word tile's size is worked out at build time so that every row
 * ends exactly at the edge, whatever the number of emoji. Nothing dangles.
 */

/** Column counts, one per container width band. app.css has the same bands. */
export const COLUMNS = [7, 8, 12, 16] as const;
const LABEL_WIDTH: Record<number, number> = { 7: 3, 8: 4, 12: 4, 16: 4 };

export interface Fit {
  /** Word tile width and height in cells. */
  w: number;
  h: number;
  /** Whether an arrow tile takes the last cell. */
  arrow: boolean;
  /** Cells the last emoji has to grow by when no word tile closes the row. */
  gap?: number;
}

export function fit(count: number, columns: number, allowArrow = true): Fit {
  const w = LABEL_WIDTH[columns];
  let best: Fit = { w, h: 1, arrow: false, gap: leftover(count + w, columns) };
  let bestCost = Infinity;
  for (const h of [1, 2]) {
    for (let w = 2; w <= columns; w += 1) {
      for (const arrow of allowArrow ? [true, false] : [false]) {
        const rest = count + (arrow ? 1 : 0);
        if ((w * h + rest) % columns !== 0) continue;
        // A two-row tile needs enough emoji to fill the space beside it.
        if (h === 2 && rest < 2 * (columns - w)) continue;
        const cost = Math.abs(w - LABEL_WIDTH[columns]) + (h - 1) * 0.5 + (arrow ? 0 : 0.3);
        if (cost < bestCost) {
          best = { w, h, arrow };
          bestCost = cost;
        }
      }
    }
  }
  return best;
}

/** The custom properties and arrow classes app.css turns into a layout. */
export function fitStyle(count: number, allowArrow = true): { style: string; arrow: string } {
  const fits = COLUMNS.map((c) => fit(count, c, allowArrow));
  return {
    style: fits
      .map((f, i) => `--l${i}:span ${f.h}/span ${f.w}${f.gap ? `;--e${i}:span ${1 + f.gap}` : ''}`)
      .join(';'),
    arrow: fits
      .map((f, i) => (f.arrow ? `a${i}` : ''))
      .join(' ')
      .trim(),
  };
}

/** Cells left over in the last row of a plain grid. */
export function leftover(count: number, columns: number): number {
  return (columns - (count % columns)) % columns;
}

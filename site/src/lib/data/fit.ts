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

export function fit(count: number, columns: number, allowArrow = true, narrowest = 2): Fit {
  const w = LABEL_WIDTH[columns];
  let best: Fit = { w, h: 1, arrow: false, gap: leftover(count + w, columns) };
  let bestCost = Infinity;
  for (const h of [1, 2]) {
    for (let w = narrowest; w <= columns; w += 1) {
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
  // Closing the row matters more than a roomy heading.
  if (bestCost === Infinity && narrowest > 2) return fit(count, columns, allowArrow);
  return best;
}

/** The custom properties and arrow classes app.css turns into a layout. */
export function fitStyle(
  count: number,
  allowArrow = true,
  name = ''
): { style: string; arrow: string } {
  // A long word is cut off in a tile two cells wide.
  const narrowest = /\S{8}/.test(name) ? 3 : 2;
  const fits = COLUMNS.map((c) => fit(count, c, allowArrow, narrowest));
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

/**
 * Several groups in one continuous grid: how wide each heading is, so that
 * no heading wraps and the last row is full. As close to four cells as the
 * numbers allow. Some endings cannot be closed by a heading alone; `end` is
 * then the width of a link that finishes the row.
 */
export function flow(counts: number[], columns = 16): { widths: number[]; end: number } {
  const narrowest = 3;
  // The cheapest way to have reached each column so far.
  let best = new Map<number, { cost: number; widths: number[] }>([[0, { cost: 0, widths: [] }]]);
  for (const count of counts) {
    const next: typeof best = new Map();
    for (const [at, { cost, widths }] of best) {
      for (let w = narrowest; at + w <= columns; w += 1) {
        const to = (at + w + count) % columns;
        const total = cost + (w - LABEL_WIDTH[columns]) ** 2;
        if (total < (next.get(to)?.cost ?? Infinity)) {
          next.set(to, { cost: total, widths: [...widths, w] });
        }
      }
    }
    best = next;
  }
  let chosen = { widths: [] as number[], end: 0 };
  let lowest = Infinity;
  for (const [at, { cost, widths }] of best) {
    const end = leftover(at, columns);
    if (end && end < narrowest) continue;
    const total = cost + (end && 12 + end);
    if (total < lowest) {
      lowest = total;
      chosen = { widths, end };
    }
  }
  return chosen;
}

/** Cells left over in the last row of a plain grid. */
export function leftover(count: number, columns: number): number {
  return (columns - (count % columns)) % columns;
}

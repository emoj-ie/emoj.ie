/**
 * Keyboard use of an emoji grid: one tab stop, then arrow keys. Movement
 * goes by position on screen, because word tiles sit among the emoji and
 * the column count changes with width; it crosses from one grid to the next.
 */
const KEYS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const cells = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>('.c')];

/** `_items` is only here so the tab stop is reset when the list changes. */
export const rove = (_items: unknown) => (grid: HTMLElement) => {
  cells(grid).forEach((c, i) => (c.tabIndex = i ? -1 : 0));

  function onKey(event: KeyboardEvent) {
    const from = (event.target as Element).closest<HTMLElement>('.c');
    const dir = KEYS[event.key];
    if (!from || !dir || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const a = from.getBoundingClientRect();
    let next: HTMLElement | null = null;
    let best = Infinity;
    for (const c of cells(document)) {
      const b = c.getBoundingClientRect();
      if (c === from || !b.width) continue;
      const dx = b.x + b.width / 2 - a.x - a.width / 2;
      const dy = b.y + b.height / 2 - a.y - a.height / 2;
      const along = dx * dir[0] + dy * dir[1];
      const across = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]);
      if (along < 20 || (dir[1] === 0 && across > 20)) continue;
      if (along + across * 3 < best) {
        best = along + across * 3;
        next = c;
      }
    }
    // The end of a row carries on into the next one.
    if (!next && dir[1] === 0) {
      const all = cells(document);
      next = all[all.indexOf(from) + dir[0]] ?? null;
    }
    next?.focus();
  }

  function onFocus(event: FocusEvent) {
    const cell = (event.target as Element).closest<HTMLElement>('.c');
    if (!cell) return;
    for (const c of cells(grid)) c.tabIndex = -1;
    cell.tabIndex = 0;
  }

  /** Names as tooltips, without sending every name twice. */
  function onHover(event: PointerEvent) {
    const cell = (event.target as Element).closest<HTMLElement>('.c');
    if (cell && !cell.title) cell.title = cell.ariaLabel ?? '';
  }

  grid.addEventListener('keydown', onKey);
  grid.addEventListener('focusin', onFocus);
  grid.addEventListener('pointerover', onHover);
  return () => {
    grid.removeEventListener('keydown', onKey);
    grid.removeEventListener('focusin', onFocus);
    grid.removeEventListener('pointerover', onHover);
  };
};

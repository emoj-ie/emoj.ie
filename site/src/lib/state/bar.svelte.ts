/**
 * The bar along the bottom: what was just copied, and what to do next.
 * It stays until it is closed, replaced, or the page changes, so nobody has
 * to race a timer to reach "Details".
 */

export interface CopiedEmoji {
  /** Untoned emoji: what the skin-tone buttons start from. */
  emoji: string;
  hexLower: string;
  annotation: string;
  /** Display name in the page's language. */
  name: string;
  href?: string;
  picture?: boolean;
  world?: string;
  /** Chosen with its tone already on: leave it as it is. */
  exact?: boolean;
}

interface Bar {
  /** Announced to screen readers and shown as the headline. */
  message: string;
  /** What landed on the clipboard. */
  value: string;
  copied: CopiedEmoji | null;
  /** Text that can also be shared from here. */
  text: string;
}

const EMPTY: Bar = { message: '', value: '', copied: null, text: '' };
let bar = $state.raw<Bar>(EMPTY);

export const getBar = () => bar;

export function showMessage(message: string, text = ''): void {
  bar = { ...EMPTY, message, text };
}

export function showCopied(message: string, value: string, copied: CopiedEmoji): void {
  bar = { ...EMPTY, message, value, copied };
}

export function closeBar(): void {
  bar = EMPTY;
}

/**
 * Page copy registry (issue #17): a detail page registers its primary
 * emoji so the global `c` shortcut copies it from anywhere on that page.
 */

import type { CopyableEmoji } from '../utils/copy';

let current: CopyableEmoji | null = null;

export function setPageEmoji(entry: CopyableEmoji | null): void {
  current = entry;
}

export function getPageEmoji(): CopyableEmoji | null {
  return current;
}

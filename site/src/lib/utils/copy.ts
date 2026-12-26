/**
 * Central copy service (issue #17).
 *
 * CRITICAL Safari rule (.planning/STATE.md): the string is built and the
 * clipboard write issued synchronously inside the user-gesture call stack —
 * no await before writeText, no fetch first. The returned promise is only
 * for feedback.
 */

import { formatCopyValue } from './copy-formats';
import { applySkinTone } from './skin-tone-apply';
import { getCopyMode } from '../state/copy-mode.svelte';
import { getSkinTone } from '../state/skin-tone.svelte';
import { addRecent } from '../state/recents.svelte';
import { showToast } from '../state/toast.svelte';
import { track, currentLocale, type CopySource } from '../analytics';

export interface CopyableEmoji {
  emoji: string;
  hexLower: string;
  annotation: string;
}

/** Synchronous-start clipboard write with execCommand fallback. */
export function writeClipboard(value: string): Promise<void> {
  try {
    return navigator.clipboard.writeText(value).catch(() => execCommandFallback(value));
  } catch {
    execCommandFallback(value);
    return Promise.resolve();
  }
}

function execCommandFallback(value: string): void {
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

/**
 * Copy an emoji in the active copy-mode with the active skin tone applied
 * (tone only affects the plain-emoji mode), update recents, show the toast.
 * Everything up to the clipboard call is synchronous.
 */
export function copyEmoji(entry: CopyableEmoji, source: CopySource = 'grid'): string {
  const mode = getCopyMode();
  const toned = applySkinTone(entry.emoji, getSkinTone());
  const value = mode === 'emoji' ? toned : formatCopyValue(mode, { ...entry, emoji: toned });
  const written = writeClipboard(value);
  // Analytics strictly after the clipboard write has been issued (#26).
  track('copy', { format: mode, source, locale: currentLocale() });
  addRecent(entry.hexLower);
  written.then(() => showToast(`Copied ${toned}!`));
  return value;
}

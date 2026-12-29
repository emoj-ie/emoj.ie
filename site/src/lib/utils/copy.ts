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
import { loadShortcodes, shortcodeFor } from '../state/shortcodes';
import { getSkinTone } from '../state/skin-tone.svelte';
import { addRecent } from '../state/recents.svelte';
import { showCopied, showMessage, type CopiedEmoji } from '../state/bar.svelte';
import { t } from '../i18n/messages';
import { track, currentLocale, type CopySource } from '../analytics';

export const copyBlockedMessage = () => t(currentLocale(), 'copyBlocked');

/** Enough to copy; the rest makes the bar more useful when it is known. */
export type CopyableEmoji = Pick<CopiedEmoji, 'emoji' | 'hexLower' | 'annotation'> &
  Partial<CopiedEmoji>;

/**
 * Synchronous-start clipboard write with execCommand fallback. Resolves
 * true only when a write path reported success — callers must not show
 * success feedback otherwise (a denied clipboard permission used to
 * produce a "Copied!" toast over an unchanged clipboard).
 */
export function writeClipboard(value: string): Promise<boolean> {
  try {
    return navigator.clipboard.writeText(value).then(
      () => true,
      // Best-effort: outside the original gesture some browsers refuse
      // execCommand too; its boolean return tells us honestly.
      () => execCommandFallback(value)
    );
  } catch {
    // clipboard API missing entirely — still inside the gesture here.
    return Promise.resolve(execCommandFallback(value));
  }
}

function execCommandFallback(value: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

/**
 * Copy words as they are: a message, a text face, a combination. With
 * `sharable`, the bar offers to share them too.
 */
export async function copyText(
  text: string,
  source: CopySource,
  sharable = false
): Promise<boolean> {
  const ok = await writeClipboard(text);
  if (ok) track('copy', { format: 'text', source, locale: currentLocale() });
  if (ok) showMessage(`${t(currentLocale(), 'copied')} ${text}`, sharable ? text : '');
  else showMessage(copyBlockedMessage());
  return ok;
}

/**
 * Copy an emoji in the active copy-mode with the active skin tone applied
 * (tone only affects the plain-emoji mode), update recents, show the bar.
 * Everything up to the clipboard call is synchronous.
 */
export function copyEmoji(entry: CopyableEmoji, source: CopySource = 'grid'): Promise<boolean> {
  const mode = getCopyMode();
  const toned = entry.exact ? entry.emoji : applySkinTone(entry.emoji, getSkinTone());
  const value =
    mode === 'emoji'
      ? toned
      : formatCopyValue(mode, {
          ...entry,
          emoji: toned,
          shortcode: mode === 'shortcode' ? shortcodeFor(entry.hexLower) : '',
        });
  if (mode === 'shortcode') loadShortcodes();
  // The write STARTS synchronously in the gesture (Safari rule); everything
  // below observes its outcome. The KPI emits exactly once per CONFIRMED
  // copy (#26/#69) — never for a write the browser refused.
  const written = writeClipboard(value);
  return written.then((ok) => {
    if (ok) {
      track('copy', { format: mode, source, locale: currentLocale() });
      addRecent(entry.hexLower);
      showCopied(`${t(currentLocale(), 'copied')} ${value}`, value, {
        name: entry.annotation,
        ...entry,
      });
    } else {
      showMessage(copyBlockedMessage());
    }
    return ok;
  });
}

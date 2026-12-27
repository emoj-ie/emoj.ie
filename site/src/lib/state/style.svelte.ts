/**
 * The emoji style this visitor picked, kept on their device. Empty means the
 * device's own emoji, which is what every page is built with; the code that
 * redraws them is only fetched once a style is picked.
 */
import { STYLES, type StyleKey } from '#lib/data/styles';

type Choice = StyleKey | '';

const STORAGE_KEY = 'emojiStyle';

function load(): Choice {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) ?? '';
    return Object.hasOwn(STYLES, stored) ? (stored as StyleKey) : '';
  } catch {
    return '';
  }
}

let style = $state<Choice>(typeof window === 'undefined' ? '' : load());

export const getStyle = (): Choice => style;

export function setStyle(next: Choice): void {
  style = next;
  try {
    if (next) localStorage.setItem(STORAGE_KEY, next);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // It still applies until the page is closed.
  }
  applyStyle();
}

let inUse = false;

/** Draw the page in the picked style. app.html has already hidden the
 * device's emoji if one was stored, so nothing flashes. */
export function applyStyle(): void {
  const root = document.documentElement;
  const wanted = style;
  if (wanted) root.dataset.style = wanted;
  else delete root.dataset.style;
  if (!wanted && !inUse) return;
  inUse = true;
  import('#lib/utils/paint')
    .then(({ paint }) => paint(wanted))
    // Offline, say: show the device's emoji rather than nothing.
    .catch(() => {
      if (style === wanted) delete root.dataset.style;
    });
}

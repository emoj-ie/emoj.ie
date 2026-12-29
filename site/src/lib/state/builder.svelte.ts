/**
 * Multi-select builder state (issue #21). sessionStorage-persisted — a
 * builder session is ephemeral by design (fresh tabs start clean).
 */

import { currentLocale } from '../analytics';
import { t } from '../i18n/messages';
import { readCombineLink } from '../utils/combine-link';
import { closeBar, showMessage } from './bar.svelte';

const browser = typeof window !== 'undefined';

const STORAGE_KEY = 'emojie-builder';
export const BUILDER_MAX = 50;

interface Persisted {
  active: boolean;
  items: string[];
}

function readPersisted(): Persisted {
  if (!browser) return { active: false, items: [] };
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { active: false, items: [] };
    const parsed = JSON.parse(raw) as Persisted;
    return {
      active: Boolean(parsed.active),
      items: Array.isArray(parsed.items)
        ? parsed.items.filter((i) => typeof i === 'string').slice(0, BUILDER_MAX)
        : [],
    };
  } catch {
    return { active: false, items: [] };
  }
}

/** Emoji that came in a link (see app.html) take the place of the last row. */
function readSent(): string[] {
  if (!browser) return [];
  try {
    const sent = readCombineLink(sessionStorage.getItem('emojie-sent') ?? '');
    sessionStorage.removeItem('emojie-sent');
    return sent;
  } catch {
    return [];
  }
}

const initial = readPersisted();
const sent = readSent();

const state = $state({
  active: initial.active,
  items: sent.length ? sent : initial.items,
});

function persist(): void {
  if (!browser) return;
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ active: state.active, items: state.items })
    );
  } catch {
    // Storage full/denied: builder still works for the page's lifetime.
  }
}

export function builderState() {
  return state;
}

export function isBuilderActive(): boolean {
  return state.active;
}

export function openBuilder(): void {
  state.active = true;
  closeBar();
  persist();
}

export function closeBuilder(): void {
  state.active = false;
  closeBar();
  persist();
}

/** Start again from a row someone sent. */
export function fillBuilder(items: string[]): void {
  state.items = items;
  openBuilder();
}

/** Append an emoji; enforces the soft cap with a friendly toast. */
export function addToBuilder(emoji: string): boolean {
  if (state.items.length >= BUILDER_MAX) {
    showMessage(t(currentLocale(), 'builderFull'));
    return false;
  }
  state.items.push(emoji);
  closeBar();
  persist();
  return true;
}

export function removeFromBuilder(index: number): void {
  if (index < 0 || index >= state.items.length) return;
  state.items.splice(index, 1);
  closeBar();
  persist();
}

/** Move the item at `index` one step; returns the new index. */
export function moveInBuilder(index: number, delta: -1 | 1): number {
  const target = index + delta;
  if (index < 0 || index >= state.items.length) return index;
  if (target < 0 || target >= state.items.length) return index;
  const [item] = state.items.splice(index, 1);
  state.items.splice(target, 0, item);
  persist();
  return target;
}

export function clearBuilder(): void {
  state.items = [];
  closeBar();
  persist();
}

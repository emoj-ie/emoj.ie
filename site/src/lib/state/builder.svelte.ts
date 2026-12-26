/**
 * Multi-select builder state (issue #21). sessionStorage-persisted — a
 * builder session is ephemeral by design (fresh tabs start clean).
 */

import { showToast } from './toast.svelte';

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

const initial = readPersisted();

const state = $state({
  active: initial.active,
  items: initial.items as string[],
  /** True while the header search has focus (tray hides on small screens). */
  searchFocused: false,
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

export function toggleBuilder(): void {
  state.active = !state.active;
  persist();
}

export function closeBuilder(): void {
  state.active = false;
  persist();
}

/** Append an emoji; enforces the soft cap with a friendly toast. */
export function addToBuilder(emoji: string): boolean {
  if (state.items.length >= BUILDER_MAX) {
    showToast("That's a lot of emoji 😅 — 50 max");
    return false;
  }
  state.items.push(emoji);
  persist();
  return true;
}

export function removeFromBuilder(index: number): void {
  if (index < 0 || index >= state.items.length) return;
  state.items.splice(index, 1);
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
  persist();
}

export function setSearchFocused(focused: boolean): void {
  state.searchFocused = focused;
}

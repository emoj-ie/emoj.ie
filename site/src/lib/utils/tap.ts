import { addToBuilder, isBuilderActive } from '../state/builder.svelte';
import { getSkinTone } from '../state/skin-tone.svelte';
import { currentLocale, type CopySource } from '../analytics';
import { tileHref, type Tile } from '../data/tiles';
import { copyEmoji, type CopyableEmoji } from './copy';
import { applySkinTone } from './skin-tone-apply';

let marked: Element | null = null;

/** Leave a tick on the last emoji used, so a repeat is easy to find. */
function mark(el: Element): void {
  marked?.classList.remove('ok');
  el.classList.add('ok');
  marked = el;
}

/** Hand the keyboard back to the emoji it left when a bar closes. */
export function returnFocus(): void {
  if (marked instanceof HTMLElement && marked.isConnected) marked.focus({ preventScroll: true });
}

/** The same rule as tapTile, for an emoji that stands on its own. */
export function tapEmoji(entry: CopyableEmoji, source: CopySource): void {
  if (isBuilderActive()) addToBuilder(applySkinTone(entry.emoji, getSkinTone()));
  else copyEmoji(entry, source);
}

/** One rule for every emoji on the site: a tap copies it, or adds it to the
 * builder when that is open. */
export function tapTile(tile: Tile, el: Element, source: CopySource, world?: string): void {
  const [emoji, hexLower, name] = tile;
  if (isBuilderActive()) {
    if (addToBuilder(applySkinTone(emoji, getSkinTone()))) mark(el);
    return;
  }
  // No await before this: Safari only allows the write inside the tap itself.
  copyEmoji(
    {
      emoji,
      hexLower,
      name,
      annotation: tile[5] || name,
      href: tileHref(tile, currentLocale() === 'ga'),
      picture: !!tile[4],
      world,
    },
    source
  ).then((ok) => ok && mark(el));
}

<script lang="ts">
  /**
   * Builder tray (issue #21): the string so far, with keyboard-complete
   * reorder and remove, and a synchronous Copy all. It takes the place of
   * the copy bar while it is open.
   */
  import {
    builderState,
    removeFromBuilder,
    moveInBuilder,
    clearBuilder,
    closeBuilder,
  } from '#lib/state/builder.svelte';
  import { writeClipboard, copyBlockedMessage } from '#lib/utils/copy';
  import { track, bucketCount } from '#lib/analytics';
  import { getBar, showMessage } from '#lib/state/bar.svelte';
  import Icon from './Icon.svelte';

  const builder = builderState();

  let trayEl = $state<HTMLElement | null>(null);
  let done = $state(false);

  // Keep the newest emoji in view as the string grows.
  $effect(() => {
    const last = trayEl?.querySelector('.builder-items');
    if (builder.items.length && last) last.scrollLeft = last.scrollWidth;
  });

  function copyAll() {
    if (builder.items.length === 0) return;
    // Safari rule: string built + write issued synchronously in the gesture.
    const value = builder.items.join('');
    const count = builder.items.length;
    const written = writeClipboard(value);
    written.then((ok) => {
      // KPI only on a confirmed copy (#26/#69).
      if (ok) track('builder-copy', { count: bucketCount(count) });
      showMessage(ok ? `Copied ${count} emoji` : copyBlockedMessage());
      // The button itself says so too: the bar is hidden while building.
      done = ok;
      setTimeout(() => (done = false), 1500);
    });
  }

  function focusItem(index: number) {
    const buttons = trayEl?.querySelectorAll<HTMLButtonElement>('.builder-item');
    buttons?.[Math.max(0, Math.min(index, (buttons?.length ?? 1) - 1))]?.focus();
  }

  function onItemKeydown(event: KeyboardEvent, index: number) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const delta = event.key === 'ArrowLeft' ? -1 : 1;
      event.preventDefault();
      if (event.shiftKey) {
        const next = moveInBuilder(index, delta as -1 | 1);
        // Re-focus the moved item at its new position after the DOM updates.
        requestAnimationFrame(() => focusItem(next));
      } else {
        focusItem(index + delta);
      }
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      removeFromBuilder(index);
      requestAnimationFrame(() => focusItem(index));
    }
  }
</script>

{#if builder.active}
  <div class="tray" role="toolbar" aria-label="Emoji builder tray" bind:this={trayEl}>
    {#if builder.items.length === 0}
      <p class="builder-empty">{getBar().message || 'Tap emoji to add them here'}</p>
    {:else}
      <div class="builder-items">
        {#each builder.items as item, i (i)}
          <button
            class="builder-item e"
            aria-label="{item} — position {i + 1} of {builder.items
              .length}. Tap to remove, Shift+arrows to reorder"
            onclick={() => removeFromBuilder(i)}
            onkeydown={(e) => onItemKeydown(e, i)}>{item}</button
          >
        {/each}
      </div>
    {/if}
    <div class="builder-actions">
      <button class="go" disabled={builder.items.length === 0} onclick={copyAll}
        >{done ? 'Copied' : 'Copy all'}</button
      >
      <button
        disabled={builder.items.length === 0}
        aria-label="Undo"
        onclick={() => removeFromBuilder(builder.items.length - 1)}><Icon name="undo" /></button
      >
      <button disabled={builder.items.length === 0} onclick={clearBuilder}>Clear</button>
      <button aria-label="Close" onclick={closeBuilder}><Icon name="close" /></button>
    </div>
  </div>
{/if}

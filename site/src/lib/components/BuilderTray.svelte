<script lang="ts">
  /**
   * Floating builder tray (issue #21): shows the composed string, keyboard-
   * complete reorder/remove, synchronous Copy all. Docked bottom-center,
   * below the copy toast; hides on small screens while search has focus.
   */
  import {
    builderState,
    removeFromBuilder,
    moveInBuilder,
    clearBuilder,
    closeBuilder,
  } from '#lib/state/builder.svelte';
  import { writeClipboard, COPY_BLOCKED_MESSAGE } from '#lib/utils/copy';
  import { track, bucketCount } from '#lib/analytics';
  import { showToast } from '#lib/state/toast.svelte';

  const builder = builderState();

  let trayEl = $state<HTMLElement | null>(null);

  function copyAll() {
    if (builder.items.length === 0) return;
    // Safari rule: string built + write issued synchronously in the gesture.
    const value = builder.items.join('');
    const count = builder.items.length;
    const written = writeClipboard(value);
    written.then((ok) => {
      // KPI only on a confirmed copy (#26/#69).
      if (ok) track('builder-copy', { count: bucketCount(count) });
      showToast(ok ? `Copied ${count} emoji! 🎉` : COPY_BLOCKED_MESSAGE);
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
  <div
    class={['builder-tray', { 'search-hidden': builder.searchFocused }]}
    role="toolbar"
    aria-label="Emoji builder tray"
    bind:this={trayEl}
  >
    {#if builder.items.length === 0}
      <span class="builder-empty">Tap any emoji to add it here</span>
    {:else}
      <div class="builder-items">
        {#each builder.items as item, i (i)}
          <button
            type="button"
            class="builder-item"
            aria-label="{item} — position {i + 1} of {builder.items
              .length}. Tap to remove, Shift+arrows to reorder"
            onclick={() => removeFromBuilder(i)}
            onkeydown={(e) => onItemKeydown(e, i)}
          >
            {item}
          </button>
        {/each}
      </div>
    {/if}
    <div class="builder-actions">
      <button
        type="button"
        class="copy-btn builder-copy"
        disabled={builder.items.length === 0}
        onclick={copyAll}
      >
        Copy all
      </button>
      <button
        type="button"
        class="builder-ghost"
        disabled={builder.items.length === 0}
        onclick={clearBuilder}
      >
        Clear
      </button>
      <button type="button" class="builder-ghost" onclick={closeBuilder}>Close</button>
    </div>
  </div>
{/if}

<style>
  .builder-tray {
    position: fixed;
    bottom: max(0.75rem, env(safe-area-inset-bottom, 0px));
    left: 50%;
    transform: translateX(-50%);
    z-index: 60; /* below .copy-toast-region (toast stacks above the tray) */
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem 1rem;
    width: max-content;
    max-width: min(100vw - 1.5rem, 44rem);
    padding: 0.7rem 0.8rem;
    border-radius: 26px;
    background: var(--bg-elevated);
    box-shadow: var(--shadow-pop);
  }

  .builder-empty {
    padding: 0.4rem;
    color: var(--text-body);
  }

  .builder-items {
    display: flex;
    flex-wrap: wrap;
    max-height: 6.5rem;
    overflow-y: auto;
  }

  .builder-item {
    min-width: 46px;
    height: 46px;
    padding: 0;
    border: 0;
    border-radius: 14px;
    background: none;
    color: var(--text-strong);
    font: 30px/1 var(--font-emoji);
    cursor: pointer;
  }

  .builder-item:hover,
  .builder-item:focus-visible {
    background: var(--bg-soft);
  }

  .builder-actions {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .builder-ghost {
    min-height: var(--touch-min);
    padding: 0 0.9rem;
    border: 0;
    border-radius: 18px;
    background: none;
    color: var(--text-strong);
    font: 600 1rem var(--font-body);
    cursor: pointer;
  }

  .builder-ghost:hover:not(:disabled) {
    background: var(--bg-soft);
  }

  .builder-ghost:disabled {
    opacity: 0.5;
    cursor: default;
  }

  /* Never cover the mobile search dropdown (issue #21 spec point 6). */
  @media (max-width: 480px) {
    .builder-tray.search-hidden {
      display: none;
    }
  }
</style>

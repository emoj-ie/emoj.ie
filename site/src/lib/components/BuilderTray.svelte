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
  } from '$lib/state/builder.svelte';
  import { writeClipboard } from '$lib/utils/copy';
  import { track, bucketCount } from '$lib/analytics';
  import { showToast } from '$lib/state/toast.svelte';

  const builder = builderState();

  let trayEl = $state<HTMLElement | null>(null);

  function copyAll() {
    if (builder.items.length === 0) return;
    // Safari rule: string built + write issued synchronously in the gesture.
    const value = builder.items.join('');
    const count = builder.items.length;
    const written = writeClipboard(value);
    // Analytics strictly after the clipboard write has been issued (#26).
    track('builder-copy', { count: bucketCount(count) });
    written.then((ok) =>
      showToast(
        ok ? `Copied ${count} emoji! 🎉` : `Couldn't copy — your browser blocked clipboard access`
      )
    );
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
    bottom: 1rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 60; /* below .copy-toast-region (toast stacks above the tray) */
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
    justify-content: center;
    max-width: min(92vw, 44rem);
    padding: 0.5rem 0.9rem;
    background: var(--bg-elevated);
    border: var(--border-chunky, 3px) solid var(--border-soft);
    border-radius: var(--radius-card, 20px);
    box-shadow: var(--shadow-md, 0 8px 24px rgba(0, 0, 0, 0.18));
  }

  .builder-empty {
    color: var(--text-muted);
    font-size: 0.9rem;
    padding: 0.55rem 0.25rem;
  }

  .builder-items {
    display: flex;
    flex-wrap: wrap;
    gap: 0.15rem;
    max-height: 5.5rem;
    overflow-y: auto;
  }

  .builder-item {
    font-size: 1.45rem;
    line-height: 1;
    padding: 0.35rem;
    min-width: 2.4rem;
    min-height: 2.4rem;
    border: 2px solid transparent;
    border-radius: var(--radius-chip, 14px);
    background: transparent;
    cursor: pointer;
  }

  .builder-item:hover,
  .builder-item:focus-visible {
    border-color: var(--pop-coral, #ff7a6b);
    background: var(--bg-soft);
  }

  .builder-actions {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .builder-actions .copy-btn {
    padding: 0.45rem 0.9rem;
  }

  .builder-ghost {
    padding: 0.45rem 0.7rem;
    background: transparent;
    border: 2px solid var(--border-soft);
    border-radius: var(--radius-chip, 14px);
    color: var(--text-body);
    font: inherit;
    font-size: 0.88rem;
    cursor: pointer;
  }

  .builder-ghost:hover:not(:disabled) {
    border-color: var(--border-strong, var(--border-soft));
  }

  .builder-ghost:disabled,
  .builder-actions .copy-btn:disabled {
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

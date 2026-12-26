<script lang="ts">
  import { getRecents } from '$lib/state/recents.svelte';
  import { loadSearchData } from '$lib/search/index';
  import type { SearchEntry } from '$lib/search/engine';
  import { copyEmoji } from '$lib/utils/copy';

  // Client-only strip: recents live in localStorage, so this renders
  // nothing at prerender time and hydrates quietly (issue #17).
  let byHex = $state<Map<string, SearchEntry> | null>(null);

  $effect(() => {
    if (getRecents().length === 0 || byHex) return;
    loadSearchData()
      .then((entries) => {
        byHex = new Map(entries.map((e) => [String(e.hexLower || '').toLowerCase(), e]));
      })
      .catch(() => {
        // Strip is decorative; search data failures stay silent here.
      });
  });

  const items = $derived(
    byHex
      ? getRecents()
          .map((hex) => byHex!.get(hex.toLowerCase()))
          .filter((e): e is SearchEntry => Boolean(e))
          .slice(0, 10)
      : []
  );

  function handleCopy(entry: SearchEntry) {
    copyEmoji(
      {
        emoji: String(entry.emoji || ''),
        hexLower: String(entry.hexLower || '').toLowerCase(),
        annotation: String(entry.annotation || ''),
      },
      'recents'
    );
  }
</script>

{#if items.length > 0}
  <section class="recents-strip" aria-label="Recently copied">
    <h2 class="recents-heading">Recently copied</h2>
    <div class="recents-row" data-testid="recents-strip">
      {#each items as entry (entry.hexLower)}
        <button
          type="button"
          class="recent-tile"
          title="Copy {entry.annotation}"
          onclick={() => handleCopy(entry)}
        >
          <span aria-hidden="true">{entry.emoji}</span>
          <span class="visually-hidden">Copy {entry.annotation}</span>
        </button>
      {/each}
    </div>
  </section>
{/if}

<style>
  .recents-strip {
    margin: 0 0 1rem;
  }

  .recents-heading {
    font-family: var(--font-display);
    font-size: 1rem;
    margin: 0 0 0.4rem;
    color: var(--text-muted);
  }

  .recents-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .recent-tile {
    min-width: var(--touch-min, 56px);
    min-height: var(--touch-min, 56px);
    display: inline-grid;
    place-items: center;
    font-size: 1.6rem;
    border: var(--border-chunky, 3px) solid var(--border-soft);
    border-radius: var(--radius-chip, 14px);
    background: var(--bg-elevated);
    cursor: pointer;
    transition:
      transform 160ms var(--spring-bounce),
      border-color 160ms ease;
  }

  .recent-tile:hover {
    transform: scale(1.08);
    border-color: var(--pop-mint, #3ec6a8);
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
</style>

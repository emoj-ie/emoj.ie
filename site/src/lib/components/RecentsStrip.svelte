<script lang="ts">
  import { getRecents } from '#lib/state/recents.svelte';
  import { loadSearchData } from '#lib/search/index';
  import type { SearchEntry } from '#lib/search/engine';
  import { copyEmoji } from '#lib/utils/copy';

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
  .recents-heading {
    margin-bottom: 0.5rem;
  }

  .recents-row {
    display: flex;
    gap: 0.25rem;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .recent-tile {
    flex: none;
    width: 60px;
    height: 60px;
    padding: 0;
    border: 0;
    border-radius: 16px;
    background: var(--bg-soft);
    color: var(--text-strong);
    font: 34px/1 var(--font-emoji);
    cursor: pointer;
    transition: transform 160ms var(--spring-bounce);
  }

  .recent-tile:active {
    transform: scale(0.9);
  }
</style>

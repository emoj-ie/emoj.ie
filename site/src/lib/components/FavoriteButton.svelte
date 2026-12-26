<script lang="ts">
  import { toggleFavorite, isFavorite } from '$lib/state/favorites.svelte';
  import { track, currentLocale } from '$lib/analytics';

  let { hex }: { hex: string } = $props();

  // Derived from the reactive favorites store so the button stays correct
  // when the component is reused across client-side navigations.
  const favorited = $derived(isFavorite(hex));

  function handleToggle() {
    toggleFavorite(hex);
    if (isFavorite(hex)) track('favorite', { locale: currentLocale() });
  }
</script>

<button
  type="button"
  class={['favorite-btn', { active: favorited }]}
  aria-label={favorited ? 'Favorited — tap to remove' : 'Favorite — tap to save'}
  aria-pressed={favorited}
  onclick={handleToggle}
>
  <span class="favorite-icon" aria-hidden="true">
    {#if favorited}
      &#x2764;&#xFE0F;
    {:else}
      &#x1F90D;
    {/if}
  </span>
  <span class="favorite-label">{favorited ? 'Favorited' : 'Favorite'}</span>
</button>

<style>
  .favorite-btn {
    min-height: var(--touch-min, 56px);
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.4rem 0.75rem;
    border: 1px solid var(--border-default, #ddd);
    border-radius: 0.5rem;
    background: var(--bg-surface, #fff);
    cursor: pointer;
    font-size: 0.9rem;
    transition:
      transform 0.15s var(--spring-bounce),
      background-color 0.15s ease,
      border-color 0.15s ease;
    color: var(--text-body, #333);
    font-family: inherit;
  }

  .favorite-btn:hover {
    background: var(--bg-hover, #f5f5f5);
    border-color: var(--border-hover, #ccc);
  }

  .favorite-btn.active {
    border-color: var(--color-accent, #e74c3c);
    background: var(--bg-accent-subtle, #fef2f2);
  }

  .favorite-icon {
    font-size: 1.1rem;
    line-height: 1;
  }
</style>

<script lang="ts">
  import { toggleFavorite, isFavorite } from '#lib/state/favorites.svelte';
  import { track, currentLocale } from '#lib/analytics';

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
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-height: var(--touch-min);
    padding: 0 1.2rem;
    border: 0;
    border-radius: 18px;
    background: var(--field);
    color: var(--text-strong);
    font: 700 1.05rem var(--font-body);
    cursor: pointer;
  }

  .favorite-icon {
    font: 1.2rem/1 var(--font-emoji);
  }
</style>

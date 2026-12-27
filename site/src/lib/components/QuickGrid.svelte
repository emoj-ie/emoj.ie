<script lang="ts">
  import { copyEmoji } from '#lib/utils/copy';
  import { applySkinTone } from '#lib/utils/skin-tone-apply';
  import { getSkinTone } from '#lib/state/skin-tone.svelte';
  import { builderState, addToBuilder } from '#lib/state/builder.svelte';

  // Tuples, not objects: this list serializes into the home document.
  let { items, verb }: { items: [string, string, string][]; verb: string } = $props();

  function pick([emoji, hexLower, annotation]: [string, string, string]) {
    if (builderState().active) addToBuilder(applySkinTone(emoji, getSkinTone()));
    else copyEmoji({ emoji, hexLower, annotation });
  }
</script>

<div class="quick-grid">
  {#each items as item (item[1])}
    <button type="button" title={item[2]} aria-label="{verb} {item[2]}" onclick={() => pick(item)}
      >{item[0]}</button
    >
  {/each}
</div>

<style>
  .quick-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(56px, 1fr));
    gap: 2px 0;
  }

  @media (min-width: 720px) {
    .quick-grid {
      grid-template-columns: repeat(auto-fill, minmax(66px, 1fr));
    }
  }

  button {
    height: 60px;
    padding: 0;
    border: 0;
    border-radius: 16px;
    background: none;
    color: var(--text-strong);
    font: 38px/1 var(--font-emoji);
    cursor: pointer;
    transition: transform 160ms var(--spring-bounce);
  }

  /* Pointer only: a touch "hover" sticks to the last tapped emoji. */
  @media (hover: hover) {
    button:hover {
      background: var(--bg-soft);
      transform: scale(1.12);
    }
  }

  button:active {
    transform: scale(0.9);
  }
</style>

<script lang="ts">
  /** Coloured cards to other pages, each with one big emoji or four small ones. */
  import type { Card } from '#lib/discovery/cards';

  let { cards }: { cards: Card[] } = $props();
</script>

<div class="tiles">
  {#each cards as c (c.href)}
    <a class={['blk', c.world ? `card w-${c.world}` : 'col colour-card']} href={c.href}
      ><b class={{ long: /\S{13}/.test(c.title) }}>{c.title}</b>{#if c.glyphs.length > 1}<span
          class="q e"
          aria-hidden="true"
          >{#each c.glyphs as g (g)}<span>{g}</span>{/each}</span
        >{:else}<span class="e one" aria-hidden="true">{c.glyphs[0]}</span>{/if}</a
    >
  {/each}
</div>

<style>
  .card {
    gap: 8px;
  }
  @media (width >= 1000px) {
    .card .long {
      font-size: 1.25rem;
    }
  }
  @media (width < 340px) {
    b:not(.long) {
      font-size: 0.9375rem;
    }
  }
  .one {
    font-size: 2.75rem;
    line-height: 1;
  }
</style>

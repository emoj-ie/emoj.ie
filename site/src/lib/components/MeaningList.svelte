<script lang="ts">
  /** Emoji beside what they mean: tap the emoji to copy, the name to read more. */
  import Glyph from './Glyph.svelte';
  import { tileHref } from '#lib/data/tiles';
  import type { Meaning } from '#lib/discovery/meaning-sets';
  import { t, type Locale } from '#lib/i18n/messages';
  import { tapTile } from '#lib/utils/tap';

  let { items, locale, world }: { items: Meaning[]; locale: Locale; world: string } = $props();
</script>

<div class="meanings">
  {#each items as { tile, meaning, when } (when ?? tile[1])}
    <article class={{ dated: when }}>
      <button
        class="c"
        aria-label="{t(locale, 'copy')} {tile[2]}"
        onclick={(e) => tapTile(tile, e.currentTarget, 'grid', world)}><Glyph {tile} /></button
      >
      <div>
        {#if when}<small>{when}</small>{/if}
        <h3><a href={tileHref(tile, locale === 'ga')}>{tile[2]}</a></h3>
        {#if meaning}<p>{meaning}</p>{/if}
      </div>
    </article>
  {/each}
</div>

<style>
  .meanings {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  article {
    display: grid;
    grid-template-columns: 96px minmax(0, 1fr);
    box-shadow: inset -1px -1px 0 var(--line);
    content-visibility: auto;
    contain-intrinsic-height: auto 104px;
  }
  /* Links lead into the middle of this long list, so its height must be real. */
  .dated {
    content-visibility: visible;
  }
  button {
    min-height: 104px;
    font-size: 60px;
  }
  button :global(img) {
    width: 68px;
    height: 68px;
  }
  article > div {
    align-self: center;
    padding: 14px var(--g) 16px 4px;
  }
  small {
    font-weight: 700;
  }
  h3 {
    margin: 0;
    font-size: 1.1875rem;
    font-weight: 800;
    letter-spacing: -0.03em;
  }
  h3 a::first-letter {
    text-transform: uppercase;
  }
  h3 a {
    display: inline-block;
    padding-block: 4px;
  }
  h3 a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  p {
    font-size: 1rem;
    line-height: 1.35;
    text-wrap: pretty;
  }
  /* The last one fills what is left of its row. */
  @media (640px <= width < 1100px) {
    .meanings {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    article:nth-child(odd):last-child {
      grid-column: span 2;
    }
  }
  @media (width >= 1100px) {
    .meanings {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    article:nth-child(3n + 1):last-child {
      grid-column: span 3;
    }
    article:nth-child(3n + 2):last-child {
      grid-column: span 2;
    }
  }
</style>

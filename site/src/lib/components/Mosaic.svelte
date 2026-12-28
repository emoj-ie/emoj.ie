<script lang="ts">
  /**
   * Emoji you tap to copy, with their own heading set into the grid so that
   * every row ends flush (see data/fit.ts).
   */
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { fitStyle } from '#lib/data/fit';
  import { tileHref, type Tile } from '#lib/data/tiles';
  import { tapTile } from '#lib/utils/tap';
  import { rove } from '#lib/utils/rove';
  import type { CopySource } from '#lib/analytics';
  import EmojiImage from './EmojiImage.svelte';
  import Icon from './Icon.svelte';

  let {
    items,
    name,
    sub = '',
    href = '',
    id = undefined,
    world = undefined,
    deco = '',
    source = 'grid',
    pictures = false,
    span = 0,
  }: {
    items: Tile[];
    name: string;
    sub?: string;
    /** Where the heading leads. */
    href?: string;
    id?: string;
    world?: string;
    /** Emoji cropped into the corner of a heading with room to spare. */
    deco?: string;
    source?: CopySource;
    /** Icons with no real character: open them, never copy them. */
    pictures?: boolean;
    /** Heading width where groups share one grid (see flow in data/fit.ts). */
    span?: number;
  } = $props();

  const ga = $derived(page.params.lang === 'ga');
  const fit = $derived(fitStyle(items.length, !!href, name));

  function onkeydown(event: KeyboardEvent, tile: Tile) {
    if (event.key !== 'Enter' || !event.shiftKey) return;
    event.preventDefault();
    goto(tileHref(tile, ga));
  }
</script>

<section
  class={['m', fit.arrow, world && `w-${world}`]}
  style="{fit.style}{span ? `;--lf:span 1/span ${span}` : ''}"
  aria-label={name}
  {@attach rove(items)}
>
  <h2 class="l" {id}>
    <svelte:element this={href ? 'a' : 'span'} href={href || undefined}
      ><span class={['lt', { long: /^.{21}|\S{12}/.test(name) }]}
        >{name}{#if sub}<small>{sub}</small>{/if}</span
      >{#if deco}<i class="e" aria-hidden="true">{deco}</i>{/if}</svelte:element
    >
  </h2>
  {#each items as tile (tile[1])}
    {#if pictures || tile[4] === 2}
      <a class="c" href={tileHref(tile, ga)} aria-label={tile[2]}
        ><EmojiImage hex={tile[1]} emoji={tile[0]} /></a
      >
    {:else}
      <button
        class="c"
        aria-label={tile[2]}
        onclick={(e) => tapTile(tile, e.currentTarget, source, world)}
        onkeydown={(e) => onkeydown(e, tile)}
        >{#if tile[4]}<EmojiImage hex={tile[1]} emoji={tile[0]} />{:else}{tile[0]}{/if}</button
      >
    {/if}
  {/each}
  {#if href}
    <a class="more" {href} tabindex="-1" aria-hidden="true"><Icon name="arrow" /></a>
  {/if}
</section>

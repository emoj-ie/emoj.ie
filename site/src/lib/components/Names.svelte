<script lang="ts">
  /**
   * Square tiles with names: the emoji copies, the name opens its page.
   * The last row is closed by a link to somewhere useful.
   */
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { leftover } from '#lib/data/fit';
  import { tileHref, type Tile } from '#lib/data/tiles';
  import { tapTile } from '#lib/utils/tap';
  import { rove } from '#lib/utils/rove';
  import type { CopySource } from '#lib/analytics';
  import EmojiImage from './EmojiImage.svelte';
  import Icon from './Icon.svelte';

  let {
    items,
    world,
    end,
    source = 'grid',
    pictures = false,
  }: {
    items: Tile[];
    world?: string;
    end: { name: string; href: string };
    source?: CopySource;
    pictures?: boolean;
  } = $props();

  const ga = $derived(page.params.lang === 'ga');
  const COLUMNS = [3, 4, 6, 8, 12];
  const spans = $derived(
    COLUMNS.map((c, i) => `--s${i}:span ${leftover(items.length, c) || c}`).join(';')
  );

  function onkeydown(event: KeyboardEvent, tile: Tile) {
    if (event.key !== 'Enter' || !event.shiftKey) return;
    event.preventDefault();
    goto(tileHref(tile, ga));
  }
</script>

<div class={['nm', world && `w-${world}`]} style={spans} {@attach rove(items)}>
  {#each items as tile (tile[1])}
    <div>
      {#if pictures}
        <a class="c" href={tileHref(tile, ga)} aria-label={tile[2]}
          ><EmojiImage hex={tile[1]} emoji={tile[0]} size={64} /></a
        >
      {:else}
        <button
          class="c"
          aria-label={tile[2]}
          onclick={(e) => tapTile(tile, e.currentTarget, source, world)}
          onkeydown={(e) => onkeydown(e, tile)}
          >{#if tile[4]}<EmojiImage
              hex={tile[1]}
              emoji={tile[0]}
              size={64}
            />{:else}{tile[0]}{/if}</button
        >
      {/if}
      <a
        class={['n', { long: tile[2].length > 36 || /[^\s-]{15}/.test(tile[2]) }]}
        href={tileHref(tile, ga)}><span>{tile[2]}</span></a
      >
    </div>
  {/each}
  <a class="end" href={end.href}>{end.name}<Icon name="arrow" /></a>
</div>

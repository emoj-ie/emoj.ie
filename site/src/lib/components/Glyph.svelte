<script lang="ts">
  /** One decorative emoji, as text or as OpenMoji's drawing (see Tile). */
  import EmojiImage from './EmojiImage.svelte';
  import type { Tile } from '#lib/data/tiles';

  let { tile }: { tile: Tile } = $props();
</script>

{#if tile[4]}<EmojiImage hex={tile[1]} emoji={tile[0]} />{:else}<span class="e" aria-hidden="true"
    >{tile[0]}</span
  >{/if}

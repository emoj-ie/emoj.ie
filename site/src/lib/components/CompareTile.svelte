<script lang="ts">
  import { page } from '$app/state';
  import type { Tile } from '#lib/data/tiles';
  import Glyph from './Glyph.svelte';

  let {
    slug,
    title,
    a,
    b,
    world,
  }: { slug: string; title: string; a: Tile; b: Tile; world: string } = $props();
</script>

<a class="blk cmp w-{world}" href="{page.params.lang === 'ga' ? '/ga' : ''}/compare/{slug}/"
  ><i><Glyph tile={a} /></i><i><Glyph tile={b} /></i><b>{title}</b></a
>

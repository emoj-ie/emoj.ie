<script lang="ts">
  /** The coloured top of an inner page: where you are, and one big emoji. */
  import type { Snippet } from 'svelte';
  import Breadcrumbs from './Breadcrumbs.svelte';
  import { titleSize } from '#lib/utils/title-size';

  let {
    title,
    sub = '',
    glyph = '',
    crumbs = [],
    children,
  }: {
    title: string;
    sub?: string;
    glyph?: string;
    crumbs?: { label: string; href?: string }[];
    children?: Snippet;
  } = $props();
</script>

<div class="poster">
  {#if crumbs.length}<Breadcrumbs items={crumbs} />{/if}
  <h1 style={titleSize(title, Boolean(glyph))}>{title}</h1>
  {#if sub}<p>{sub}</p>{/if}
  {@render children?.()}
  {#if glyph}<span class="e" aria-hidden="true">{glyph}</span>{/if}
</div>

<script lang="ts">
  import CategoryWall from '#lib/components/CategoryWall.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import { page } from '$app/state';
  import { loadSearchData } from '#lib/search/index';
  import type { SearchEntry } from '#lib/search/engine';

  const is404 = $derived(page.status === 404);

  // Legacy-URL rescue (issue #15): the pre-SvelteKit scheme ended detail
  // routes with "--{hex}" (e.g. /smileys-emotion/face-smiling/
  // grinning-face--1f600/). No redirects exist by decision — but when a
  // stray visitor lands here from one, we can parse the hex and offer the
  // right page directly.
  let rescued = $state<SearchEntry | null>(null);

  $effect(() => {
    if (!is404 || typeof window === 'undefined') return;
    const match = /--([0-9a-f]{2,6}(?:-[0-9a-f]{2,6})*)\/?$/i.exec(window.location.pathname);
    if (!match) return;
    const hex = match[1].toLowerCase();
    loadSearchData()
      .then((entries) => {
        rescued =
          entries.find((e) => e.hexLower === hex || e.hexLower === hex.replace(/-fe0f/g, '')) ??
          null;
      })
      .catch(() => {
        // Rescue is best-effort; the search box is still right there.
      });
  });
</script>

<svelte:head>
  <title>{is404 ? 'Page Not Found' : 'Something Went Wrong'} | emoj.ie</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main id="main-content" class="w-home">
  <Poster
    title={is404 ? 'That page hopped away' : 'Something went wrong'}
    sub={is404
      ? 'It may have moved, or never existed. Every emoji is one search away.'
      : (page.error?.message ?? 'An unexpected error occurred.')}
    glyph={is404 ? '🐇' : '😕'}
  />
  {#if rescued}
    <a href={String(rescued.detailRoute)} class="blk rescue-link">
      <small>Were you looking for</small><b>{rescued.emoji} {rescued.annotation}?</b>
    </a>
  {/if}
  <CategoryWall locale="en" />
</main>

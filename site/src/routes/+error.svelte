<script lang="ts">
  import { page } from '$app/state';
  import { loadSearchData } from '$lib/search/index';
  import type { SearchEntry } from '$lib/search/engine';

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

  function focusSearch() {
    document.querySelector<HTMLInputElement>('.search-island input[type="search"]')?.focus();
  }
</script>

<svelte:head>
  <title>{is404 ? 'Page Not Found' : 'Something Went Wrong'} | emoj.ie</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main id="main-content" class="page-main">
  <section class="panel-shell">
    <div class="not-found-content">
      <span class="not-found-emoji" aria-hidden="true">{is404 ? '\u{1F407}' : '\u{1F615}'}</span>
      <h1>{is404 ? 'That page hopped away' : 'Something went wrong'}</h1>
      <p>
        {#if is404}
          It may have moved, or it never existed — but every emoji is one search away.
        {:else}
          {page.error?.message ?? 'An unexpected error occurred.'}
        {/if}
      </p>

      {#if rescued}
        <a href={String(rescued.detailRoute)} class="rescue-link">
          Were you looking for <span class="rescue-emoji">{rescued.emoji}</span>
          <strong>{rescued.annotation}</strong>?
        </a>
      {/if}

      {#if is404}
        <button type="button" class="copy-btn" onclick={focusSearch}>Try searching</button>
      {/if}
      <a href="/" class="home-link">or go back home</a>
    </div>
  </section>
</main>

<style>
  .not-found-content {
    text-align: center;
    display: grid;
    gap: 0.75rem;
    justify-items: center;
    padding: 2rem 0;
  }

  .not-found-emoji {
    font-size: 4rem;
    line-height: 1;
  }

  h1 {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.8rem, 4vw, 2.8rem);
    letter-spacing: -0.02em;
    color: var(--text-strong);
  }

  p {
    color: var(--text-body);
    max-width: 48ch;
  }

  .rescue-link {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.65rem 1.1rem;
    border: 1px solid var(--border-default, #ddd);
    border-radius: 0.6rem;
    background: var(--bg-surface, #fff);
    text-decoration: none;
    color: var(--text-strong);
  }

  .rescue-link:hover {
    background: var(--bg-hover, #f5f5f5);
  }

  .rescue-emoji {
    font-size: 1.3rem;
  }

  .home-link {
    font-size: 0.9rem;
    color: var(--text-muted, #888);
  }
</style>

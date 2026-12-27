<script lang="ts">
  import { setSearchFocused } from '#lib/state/builder.svelte';
  import { page } from '$app/state';
  import { t, localeFromParam as lfp } from '#lib/i18n/messages';
  import { tick } from 'svelte';
  import { goto } from '$app/navigation';
  import { loadSearchData } from '#lib/search/index';
  import EmojiImage from './EmojiImage.svelte';
  import { filterAndRankEntries, type SearchEntry } from '#lib/search/engine';
  import { copyEmoji } from '#lib/utils/copy';
  import { track, currentLocale } from '#lib/analytics';

  let query = $state('');
  let results = $state<SearchEntry[]>([]);
  let isOpen = $state(false);
  // Milliseconds from ranking start to results rendered, exposed as
  // data-search-ms for the performance budget spec (tests/search-perf).
  let searchMs = $state<number | null>(null);
  let searchSeq = $state(0);
  let isLoading = $state(false);
  let dataLoaded = $state(false);
  let searchData: SearchEntry[] = [];
  // The header survives client-side navigation between / and /ga/, so the
  // cached index must be keyed by locale or an EN index serves Irish pages.
  let loadedLocale: string | null = null;
  // Monotonic guard: two overlapping loads (fast locale switch) must not
  // let the slower, superseded locale win the cache.
  let loadGeneration = 0;
  let announceTimer: ReturnType<typeof setTimeout> | null = null;
  const uiLocale = $derived(lfp(page.params.lang));
  let inputEl: HTMLInputElement | undefined = $state();
  let containerEl: HTMLDivElement | undefined = $state();
  // Roving result highlight for ↓/↑/Enter (issue #17).
  let activeIndex = $state(-1);
  let resultAnnouncement = $state('');

  async function ensureDataLoaded() {
    const locale = lfp(page.params.lang);
    if (dataLoaded && loadedLocale === locale) return;
    // Hold searches while the right locale's index is in flight so a
    // keystroke can't rank against the other locale's data.
    dataLoaded = false;
    isLoading = true;
    const generation = ++loadGeneration;
    try {
      const loaded = await loadSearchData(locale);
      if (generation !== loadGeneration) return; // superseded by a newer load
      searchData = loaded;
      dataLoaded = true;
      loadedLocale = locale;
      // A query typed while the index was loading was dropped by the
      // early return in performSearch — serve it now.
      if (query.trim()) performSearch();
    } catch (err) {
      console.error('Failed to load search data:', err);
    } finally {
      if (generation === loadGeneration) isLoading = false;
    }
  }

  /** An empty field announces nothing: cancel a pending count and clear a
   * stale one, or Escape/backspace would leave "No results" (or the
   * previous count) in the live region for a field with no query. */
  function clearAnnouncement() {
    if (announceTimer) {
      clearTimeout(announceTimer);
      announceTimer = null;
    }
    resultAnnouncement = '';
  }

  async function performSearch() {
    if (!query.trim()) {
      results = [];
      isOpen = false;
      clearAnnouncement();
      return;
    }

    if (!dataLoaded) return;

    const started = performance.now();
    const matched = filterAndRankEntries(searchData, query);
    results = matched.slice(0, 20);
    activeIndex = results.length > 0 ? 0 : -1;
    isOpen = true;
    if (!searchTracked) {
      // Once per session of typing (#26): first result render after focus,
      // never per keystroke. Re-arms when the field loses focus.
      searchTracked = true;
      track('search', { locale: currentLocale() });
    }
    await tick();
    searchMs = performance.now() - started;
    searchSeq += 1;
    // The RESULTS render per keystroke (issue #10 budgets input→results at
    // 50ms and ranking takes single-digit ms — a debounce would be pure
    // added latency). Only the aria-live ANNOUNCEMENT settles, so screen
    // readers hear one count per pause, not one per keystroke (issue #19).
    if (announceTimer) clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      announceTimer = null;
      // "Results: 3" / "Torthaí: 3" — one shape for both locales and for
      // zero; the label-first form sidesteps Irish numeral mutations.
      resultAnnouncement = `${t(uiLocale, 'resultsCount')}: ${results.length}`;
    }, 150);
  }

  function handleInput(e: Event) {
    query = (e.target as HTMLInputElement).value;
    performSearch();
  }

  let searchTracked = false;

  async function handleFocus() {
    setSearchFocused(true);
    await ensureDataLoaded();
    if (query.trim() && results.length > 0) {
      isOpen = true;
    }
  }

  function moveHighlight(delta: number) {
    if (results.length === 0) return;
    activeIndex = (activeIndex + delta + results.length) % results.length;
    containerEl
      ?.querySelectorAll('.search-result')
      [activeIndex]?.scrollIntoView({ block: 'nearest' });
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      // First Esc clears the query; a second blurs (issue #17 keymap).
      if (query) {
        e.preventDefault();
        query = '';
        results = [];
        isOpen = false;
        activeIndex = -1;
        clearAnnouncement();
      } else {
        inputEl?.blur();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveHighlight(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveHighlight(-1);
    } else if (e.key === 'Enter') {
      // Results render synchronously on input, so this is always the
      // current query's list and a prior ArrowDown highlight survives.
      const entry = results[activeIndex];
      if (!entry) return;
      e.preventDefault();
      if (e.shiftKey) {
        goto(String(entry.detailRoute || '/'));
      } else {
        // Copy in the active mode with the active tone — string built and
        // clipboard written synchronously in this gesture (Safari rule).
        copyEmoji(
          {
            emoji: String(entry.emoji || ''),
            hexLower: String(entry.hexLower || entry.hexcode || '').toLowerCase(),
            annotation: String(entry.annotation || ''),
          },
          'search'
        );
      }
    }
  }

  function handleClickOutside(e: MouseEvent) {
    if (containerEl && !containerEl.contains(e.target as Node)) {
      isOpen = false;
    }
  }

  function getResultLink(entry: SearchEntry): string {
    return String(entry.detailRoute || '/');
  }

  // Register click-outside listener
  $effect(() => {
    if (typeof document === 'undefined') return;
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  });
</script>

<div
  class="search-island"
  bind:this={containerEl}
  data-search-ms={searchMs === null ? undefined : searchMs.toFixed(1)}
  data-search-seq={searchSeq}
  data-search-count={results.length}
>
  <span class="sr-only" aria-live="polite">{resultAnnouncement}</span>
  <div class="header-search" role="search">
    <input
      bind:this={inputEl}
      type="search"
      placeholder={t(uiLocale, 'searchPlaceholder')}
      aria-label={t(uiLocale, 'searchPlaceholder')}
      autocomplete="off"
      value={query}
      oninput={handleInput}
      onfocus={handleFocus}
      onblur={() => {
        // Drop a pending announcement for a field nobody is reading.
        if (announceTimer) {
          clearTimeout(announceTimer);
          announceTimer = null;
        }
        setSearchFocused(false);
        searchTracked = false;
      }}
      onkeydown={handleKeydown}
      role="combobox"
      aria-expanded={isOpen && results.length > 0}
      aria-controls="search-results-listbox"
      aria-activedescendant={activeIndex >= 0 && isOpen
        ? `search-option-${activeIndex}`
        : undefined}
    />
    <span class="icon"></span>
  </div>

  {#if isLoading && query.trim()}
    <div class="search-overlay">
      <div class="search-loading">Loading search data...</div>
    </div>
  {/if}

  {#if isOpen && results.length === 0 && query.trim() && dataLoaded}
    <div class="search-overlay">
      <div class="search-empty">No emoji found for “{query.trim()}” — try “cat” or “heart”?</div>
    </div>
  {/if}

  {#if isOpen && results.length > 0}
    <div
      class="search-overlay"
      id="search-results-listbox"
      role="listbox"
      aria-label={t(uiLocale, 'searchResultsLabel')}
    >
      {#each results as entry, i (entry.hexcode || entry.hexLower)}
        <a
          href={getResultLink(entry)}
          class={['search-result', { active: i === activeIndex }]}
          role="option"
          aria-selected={i === activeIndex}
          id="search-option-{i}"
        >
          {#if /^(extras|flags)/.test(String(entry.group))}
            <EmojiImage
              hex={entry.hexcode || entry.hexLower || ''}
              annotation={entry.annotation || ''}
              size={36}
              useLocal={entry.useLocalAsset !== false}
              emoji={entry.emoji}
              decorative
            />
            <span class="search-result-emoji" hidden>{entry.emoji || ''}</span>
          {:else}
            <span class="search-result-emoji glyph" aria-hidden="true">{entry.emoji || ''}</span>
          {/if}
          <span class="search-result-name">{entry.annotation || ''}</span>
        </a>
      {/each}
    </div>
  {/if}
</div>

<style>
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  .search-island {
    position: relative;
    flex: 1 1 24rem;
    min-width: 0;
    max-width: 38rem;
  }

  @media (max-width: 719px) {
    .search-island {
      max-width: none;
    }
  }

  .header-search {
    position: relative;
  }

  .header-search input {
    display: block;
    width: 100%;
    height: var(--touch-min);
    padding: 0 1.1rem 0 3.1rem;
    border: 0;
    border-radius: 18px;
    background: var(--field);
    color: var(--text-strong);
    font: 500 1.1rem var(--font-body);
    appearance: none;
  }

  .header-search input::placeholder {
    color: var(--text-muted);
    opacity: 1;
  }

  .header-search input:focus {
    outline: 3px solid var(--focus);
    outline-offset: 0;
  }

  .header-search .icon {
    --icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.6' stroke-linecap='round'%3E%3Ccircle cx='10.500' cy='10.500' r='6.500'/%3E%3Cpath d='m20 20-4.800-4.800'/%3E%3C/svg%3E");
    position: absolute;
    left: 1.05rem;
    top: 17px;
    color: var(--text-strong);
    pointer-events: none;
  }

  .search-overlay {
    position: absolute;
    top: calc(100% + 0.4rem);
    left: 0;
    right: 0;
    z-index: 100;
    max-height: min(26rem, 60vh);
    overflow-y: auto;
    padding: 0.4rem;
    border-radius: 20px;
    background: var(--bg-elevated);
    box-shadow: var(--shadow-pop);
  }

  .search-loading,
  .search-empty {
    padding: 1.2rem;
    text-align: center;
    color: var(--text-body);
  }

  .search-result {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    min-height: var(--touch-min);
    padding: 0.25rem 0.8rem;
    border-radius: 14px;
    color: var(--text-strong);
    font-weight: 500;
    text-decoration: none;
  }

  .search-result:hover,
  .search-result.active {
    background: var(--bg-soft);
  }

  .search-result-emoji {
    font-size: 30px;
  }

  .search-result-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .search-result-name::first-letter {
    text-transform: uppercase;
  }
</style>

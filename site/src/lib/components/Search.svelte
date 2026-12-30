<script lang="ts">
  import { page } from '$app/state';
  import { t, localeFromPath as lfp } from '#lib/i18n/messages';
  import { onMount, tick } from 'svelte';
  import { afterNavigate, goto } from '$app/navigation';
  import { loadSearchData, messageThemes, searchAnswers } from '#lib/search/index';
  import { messagesFor, type FoundMessages } from '#lib/search/messages';
  import EmojiImage from './EmojiImage.svelte';
  import FlagText from './FlagText.svelte';
  import CategoryWall from './CategoryWall.svelte';
  import Icon from './Icon.svelte';
  import { filterAndRankEntries, type SearchEntry } from '#lib/search/engine';
  import { copyEmoji, copyText } from '#lib/utils/copy';
  import { applySkinTone } from '#lib/utils/skin-tone-apply';
  import { getSkinTone } from '#lib/state/skin-tone.svelte';
  import { addToBuilder, isBuilderActive } from '#lib/state/builder.svelte';
  import { track, currentLocale } from '#lib/analytics';

  let query = $state('');
  let results = $state<SearchEntry[]>([]);
  let messages = $state<FoundMessages>();
  let isOpen = $state(false);
  // Milliseconds from ranking start to results rendered, exposed as
  // data-search-ms for the performance budget spec (tests/search-perf).
  let searchMs = $state<number | null>(null);
  let searchSeq = $state(0);
  let dataLoaded = $state(false);
  let searchData: SearchEntry[] = [];
  // The header survives client-side navigation between / and /ga/, so the
  // cached index must be keyed by locale or an EN index serves Irish pages.
  let loadedLocale: string | null = null;
  // Monotonic guard: two overlapping loads (fast locale switch) must not
  // let the slower, superseded locale win the cache.
  let loadGeneration = 0;
  let announceTimer: ReturnType<typeof setTimeout> | null = null;
  const uiLocale = $derived(lfp(page.url.pathname));
  let inputEl: HTMLInputElement | undefined = $state();
  let containerEl: HTMLDivElement | undefined = $state();
  // Roving result highlight for ↓/↑/Enter (issue #17).
  let activeIndex = $state(-1);
  let resultAnnouncement = $state('');

  async function ensureDataLoaded() {
    const locale = lfp(page.url.pathname);
    if (dataLoaded && loadedLocale === locale) return;
    // Hold searches while the right locale's index is in flight so a
    // keystroke can't rank against the other locale's data.
    dataLoaded = false;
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
    const matched = filterAndRankEntries(searchData, query, searchAnswers(uiLocale));
    // Full rows at 3, 4, 6 and 8 across.
    results = matched.slice(0, 24);
    messages = messagesFor(query, messageThemes(uiLocale));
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

  let searchTracked = false;

  async function handleFocus() {
    await ensureDataLoaded();
    if (query.trim() && results.length > 0) {
      isOpen = true;
    }
  }

  // Someone quick, or on a slow line, types before the page has woken up.
  // bind:value has already picked the text up; the focus event is long gone.
  onMount(() => {
    if (query || document.activeElement === inputEl) ensureDataLoaded();
  });

  function columns(): number {
    const list = document.getElementById('search-results-listbox');
    return list ? getComputedStyle(list).gridTemplateColumns.split(' ').length : 1;
  }

  /** Move by one, or by a row when there is a row to move to. */
  function moveHighlight(delta: number) {
    const next = activeIndex + delta;
    if (next < 0 || next >= results.length) return;
    activeIndex = next;
    containerEl
      ?.querySelectorAll('.search-result')
      [activeIndex]?.scrollIntoView({ block: 'nearest' });
  }

  function copyResult(entry: SearchEntry) {
    const emoji = String(entry.emoji || '');
    if (isBuilderActive()) {
      addToBuilder(applySkinTone(emoji, getSkinTone()));
      return;
    }
    // Copy in the active mode with the active tone — string built and
    // clipboard written synchronously in this gesture (Safari rule).
    copyEmoji(
      {
        emoji,
        hexLower: String(entry.hexLower || entry.hexcode || '').toLowerCase(),
        annotation: String(entry.annotation || ''),
        href: getResultLink(entry),
        picture: needsPicture(entry),
        world: String(entry.group),
      },
      'search'
    );
  }

  /** Bonus icons have no character to copy, so they open instead. */
  function handleResultClick(e: MouseEvent, entry: SearchEntry, i: number) {
    activeIndex = i;
    if (e.ctrlKey || e.metaKey || e.shiftKey || entry.group === 'extras-openmoji') {
      isOpen = false;
      return;
    }
    e.preventDefault();
    copyResult(entry);
  }

  const needsPicture = (entry: SearchEntry) => /^(extras|flags)/.test(String(entry.group));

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
    } else if (e.key.startsWith('Arrow') && (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey)) {
      // Selecting text or jumping by word: the box's own business.
      return;
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveHighlight(columns());
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveHighlight(-columns());
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      // Only once the caret has nowhere left to go in the text.
      if (!isOpen || inputEl?.selectionStart !== query.length) return;
      if (e.key === 'ArrowLeft' && activeIndex === 0) return;
      e.preventDefault();
      moveHighlight(e.key === 'ArrowRight' ? 1 : -1);
    } else if (e.key === 'Enter') {
      // Results render synchronously on input, so this is always the
      // current query's list and a prior ArrowDown highlight survives.
      const entry = results[activeIndex];
      if (!entry) return;
      e.preventDefault();
      if (e.shiftKey || entry.group === 'extras-openmoji') {
        isOpen = false;
        goto(getResultLink(entry));
      } else {
        copyResult(entry);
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

  // Results belong to the page they were opened on.
  afterNavigate(() => {
    isOpen = false;
  });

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
  <span class="sr" aria-live="polite">{resultAnnouncement}</span>
  <div class="header-search" role="search">
    <Icon name="search" />
    <input
      bind:this={inputEl}
      type="search"
      placeholder={t(uiLocale, 'searchPlaceholder')}
      aria-label={t(uiLocale, 'searchPlaceholder')}
      autocomplete="off"
      enterkeyhint="search"
      bind:value={query}
      oninput={performSearch}
      onfocus={handleFocus}
      onblur={() => {
        // Drop a pending announcement for a field nobody is reading.
        if (announceTimer) {
          clearTimeout(announceTimer);
          announceTimer = null;
        }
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
  </div>

  {#if isOpen && results.length > 0}
    <div class="search-overlay">
      {#if messages}
        <div class="found">
          <a href="{uiLocale === 'ga' ? '/ga' : ''}/emoji-messages/{messages.slug}/"
            >{messages.title}<Icon name="arrow" /></a
          >
          <!-- One word is most likely after an emoji; a phrase wants saying. -->
          {#if query.trim().includes(' ')}
            {#each messages.items as text (text)}
              <button onclick={() => copyText(text, 'search')}><FlagText {text} /></button>
            {/each}
          {/if}
        </div>
      {/if}
      <div
        class="results"
        id="search-results-listbox"
        role="listbox"
        aria-label={t(uiLocale, 'searchResultsLabel')}
      >
        {#each results as entry, i (entry.hexcode || entry.hexLower)}
          <a
            href={getResultLink(entry)}
            class={['search-result', `w-${entry.group}`, { active: i === activeIndex }]}
            role="option"
            tabindex="-1"
            aria-selected={i === activeIndex}
            id="search-option-{i}"
            onclick={(e) => handleResultClick(e, entry, i)}
          >
            <span class="search-result-emoji e" aria-hidden="true"
              >{#if needsPicture(entry)}<EmojiImage
                  hex={String(entry.hexLower)}
                  emoji={String(entry.emoji)}
                />{:else}{entry.emoji}{/if}</span
            >
            <span class="search-result-name">{entry.annotation}</span>
          </a>
        {/each}
      </div>
    </div>
  {:else if isOpen && query.trim() && dataLoaded}
    <div class="search-overlay">
      <p class="search-empty">{t(uiLocale, 'noResults')}</p>
      <CategoryWall locale={uiLocale} />
    </div>
  {/if}
</div>

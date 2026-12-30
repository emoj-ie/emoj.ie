<script lang="ts">
  import ShareDay from './ShareDay.svelte';
  import { loadSearchData } from '#lib/search/index';
  import type { SearchEntry } from '#lib/search/engine';
  import { pickEotd, dublinDateString, type EotdPick } from '#lib/discovery/eotd';
  import { copyEmoji } from '#lib/utils/copy';
  import { tapEmoji } from '#lib/utils/tap';
  import { track, currentLocale } from '#lib/analytics';

  // Both features hydrate from the search index (already SW-cached and
  // idle-warmed on home) and the list of days; both work offline. The tiles have fixed heights, so filling them in moves
  // nothing (issue #20).
  let entries = $state<SearchEntry[] | null>(null);
  // Surprise draws from renderable emoji only: extras-* are OpenMoji-/
  // Unicode-only sequences that show as tofu in a native glyph, and
  // components/regional indicators are bare modifiers, not emoji.
  const surprisePool = $derived(
    (entries ?? []).filter(
      (e) =>
        !String(e.group || '').startsWith('extras-') &&
        String(e.group || '') !== 'component' &&
        String(e.subgroup || '') !== 'regional-indicator'
    )
  );
  let eotd = $state<EotdPick | null>(null);
  let surprise = $state<SearchEntry | null>(null);

  $effect(() => {
    // Strictly after the load event: Discovery is decorative and must
    // never make first paint pay for the search index (issue #10 budget).
    const start = () => {
      loadSearchData()
        .then(async (loaded) => {
          entries = loaded;
          const days = await (await fetch('/days.json')).json();
          eotd = pickEotd(loaded, days, dublinDateString());
        })
        .catch(() => {
          // Discovery is decorative; the page works without it.
        });
    };
    if (document.readyState === 'complete') {
      start();
    } else {
      window.addEventListener('load', start, { once: true });
      return () => window.removeEventListener('load', start);
    }
  });

  function toCopyable(entry: SearchEntry) {
    return {
      emoji: String(entry.emoji || ''),
      hexLower: String(entry.hexLower || '').toLowerCase(),
      annotation: String(entry.annotation || ''),
      href: String(entry.detailRoute),
      world: String(entry.group),
    };
  }

  function surpriseMe() {
    if (surprisePool.length === 0) return;
    track('surprise', { locale: currentLocale() });
    let next = surprise;
    while (next === surprise) next = surprisePool[Math.floor(Math.random() * surprisePool.length)];
    surprise = next;
    tapEmoji(toCopyable(next!), 'discovery');
  }
</script>

<section class="disc" aria-label="Discover">
  <div class="blk day w-{eotd?.entry.group ?? 'food-drink'}">
    <h2><a href="/emoji-of-the-day/">Emoji of the day</a></h2>
    {#if eotd}
      <p><b>{eotd.entry.annotation}</b>{eotd.reason}</p>
      <span class="e discovery-emoji" aria-hidden="true">{eotd.entry.emoji}</span>
      <div>
        <button onclick={() => eotd && copyEmoji(toCopyable(eotd.entry), 'discovery')}>Copy</button>
        <a href={String(eotd.entry.detailRoute)}>About it</a>
        <ShareDay emoji={String(eotd.entry.emoji)} reason={eotd.reason} />
      </div>
    {/if}
  </div>
  <button class="blk sur w-people-body" onclick={surpriseMe} disabled={!entries}
    ><b>{surprise ? String(surprise.annotation) : 'Surprise me'}</b>{#key surprise}<span
        class="e"
        aria-hidden="true">{surprise?.emoji ?? '🎲'}</span
      >{/key}</button
  >
  <a class="blk nu w-travel-places" href="/new/"
    ><b>What’s new</b><span class="e" aria-hidden="true">✨</span></a
  >
</section>

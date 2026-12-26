<script lang="ts">
  import { loadSearchData } from '$lib/search/index';
  import type { SearchEntry } from '$lib/search/engine';
  import { pickEotd, dublinDateString, type EotdPick } from '$lib/discovery/eotd';
  import { copyEmoji } from '$lib/utils/copy';
  import { track, currentLocale } from '$lib/analytics';

  // Both features hydrate from the search index (already SW-cached and
  // idle-warmed on home): deterministic EotD with zero extra requests,
  // works offline. Boxes keep fixed min-heights so hydration causes no
  // layout shift (issue #20).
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
  let surpriseKey = $state(0);

  $effect(() => {
    // Strictly after the load event: Discovery is decorative and must
    // never make first paint pay for the search index (issue #10 budget).
    const start = () => {
      loadSearchData()
        .then((loaded) => {
          entries = loaded;
          eotd = pickEotd(loaded, dublinDateString());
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
    };
  }

  function surpriseMe() {
    if (surprisePool.length === 0) return;
    track('surprise', { locale: currentLocale() });
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const next = surprisePool[Math.floor(Math.random() * surprisePool.length)];
      if (next !== surprise) {
        surprise = next;
        break;
      }
    }
    surpriseKey += 1; // re-trigger the bounce-in
  }

  function detailRoute(entry: SearchEntry): string {
    return String(entry.detailRoute || `/emoji/${entry.slug}/`);
  }
</script>

<section class="discovery" aria-label="Discovery">
  <div class="discovery-box eotd-box">
    <h2>Emoji of the day</h2>
    {#if eotd}
      <div class="discovery-card">
        <a
          class="discovery-emoji"
          href={detailRoute(eotd.entry)}
          aria-label={String(eotd.entry.annotation || '')}
        >
          <span aria-hidden="true">{eotd.entry.emoji}</span>
        </a>
        <p class="discovery-line">{eotd.line}</p>
        <div class="discovery-actions">
          <button
            type="button"
            class="copy-btn"
            onclick={() => eotd && copyEmoji(toCopyable(eotd.entry), 'discovery')}
          >
            Copy {eotd.entry.emoji}
          </button>
          <a class="discovery-more hit-target" href={detailRoute(eotd.entry)}>About this emoji</a>
        </div>
      </div>
    {:else}
      <!-- Prerendered at the same size as the real card: the post-load swap
           must never paint anything larger, or LCP moves from first paint to
           index-load time (issue #10 budget). -->
      <div class="discovery-card">
        <span class="discovery-emoji" aria-hidden="true"><span>🌟</span></span>
        <p class="discovery-line discovery-waiting">Today's star is warming up…</p>
        <div class="discovery-actions">
          <button type="button" class="copy-btn" disabled>Copy</button>
        </div>
      </div>
    {/if}
  </div>

  <div class="discovery-box surprise-box">
    <h2>Feeling lucky?</h2>
    {#if surprise}
      {#key surpriseKey}
        <div class="discovery-card surprise-card">
          <a
            class="discovery-emoji"
            href={detailRoute(surprise)}
            aria-label={String(surprise.annotation || '')}
          >
            <span aria-hidden="true">{surprise.emoji}</span>
          </a>
          <p class="discovery-line">{surprise.annotation}</p>
          <div class="discovery-actions">
            <button
              type="button"
              class="copy-btn"
              onclick={() => surprise && copyEmoji(toCopyable(surprise), 'discovery')}
            >
              Copy
            </button>
            <button type="button" class="copy-btn surprise-again" onclick={surpriseMe}
              >Again!</button
            >
            <a class="discovery-more hit-target" href={detailRoute(surprise)}>Details</a>
          </div>
        </div>
      {/key}
    {:else}
      <div class="discovery-card">
        <p class="discovery-line">One tap, one random emoji, zero regrets.</p>
        <div class="discovery-actions">
          <button type="button" class="copy-btn" onclick={surpriseMe} disabled={!entries}>
            Surprise me
          </button>
        </div>
      </div>
    {/if}
  </div>
</section>

<style>
  .discovery {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
    gap: 1rem;
    margin: 0 0 1.25rem;
  }

  .discovery-box {
    min-height: 13rem;
    padding: 1rem 1.2rem;
    border: var(--border-chunky, 3px) solid var(--border-soft);
    border-radius: var(--radius-card, 20px);
    background: var(--bg-elevated);
    box-shadow: var(--shadow-xs);
  }

  .discovery-box h2 {
    margin: 0 0 0.5rem;
    font-family: var(--font-display);
    font-size: 1.05rem;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .discovery-card {
    display: grid;
    gap: 0.5rem;
    justify-items: start;
  }

  .surprise-card {
    animation: pop-bounce 360ms var(--spring-bounce);
  }

  .discovery-emoji {
    font-size: 3.2rem;
    line-height: 1;
    text-decoration: none;
    min-width: var(--touch-min, 56px);
    min-height: var(--touch-min, 56px);
    display: inline-grid;
    place-items: center;
  }

  .discovery-line {
    margin: 0;
    color: var(--text-body);
  }

  .discovery-waiting {
    color: var(--text-muted);
  }

  .discovery-actions {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex-wrap: wrap;
  }

  .discovery-actions .copy-btn {
    min-height: var(--touch-min, 56px);
    padding: 0.4rem 1rem;
  }

  .discovery-more {
    font-size: 0.88rem;
    color: var(--brand-primary);
  }
</style>

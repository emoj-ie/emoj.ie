<script lang="ts">
  import { onMount } from 'svelte';
  import RecentsStrip from '#lib/components/RecentsStrip.svelte';
  import QuickGrid from '#lib/components/QuickGrid.svelte';
  import Discovery from '#lib/components/Discovery.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { organizationSchema, websiteSchema } from '#lib/utils/seo';
  import { warmUpSearchData } from '#lib/search/index';
  import { t } from '#lib/i18n/messages';

  let { data } = $props();

  // Warm the search index while the browser is idle so the first search
  // keystroke doesn't pay for the fetch. Never blocks first paint.
  onMount(() => {
    // bind: a detached Window method can throw "Illegal invocation" in
    // some engines (Chromium is lenient; others unverified).
    const idle =
      window.requestIdleCallback?.bind(window) ?? ((cb: () => void) => setTimeout(cb, 1500));
    const schedule = () => idle(() => warmUpSearchData(data.locale));
    // Strictly after the load event: first paint must never pay for the
    // index (search-perf budget, issue #10).
    if (document.readyState === 'complete') {
      schedule();
    } else {
      window.addEventListener('load', schedule, { once: true });
    }
  });

  const ga = $derived(data.locale === 'ga');
  const title = $derived(
    ga
      ? 'Cuardaigh, Cóipeáil agus Fiosraigh Emojis | emoj.ie'
      : 'Search, Copy, And Explore Emojis | emoj.ie'
  );
  const description = $derived(
    ga
      ? t('ga', 'homeIntro')
      : 'Search emojis by category, copy in multiple formats, and jump to detailed pages.'
  );
  const canonicalUrl = $derived(ga ? 'https://emoj.ie/ga/' : 'https://emoj.ie/');
  const jsonLd = [organizationSchema(), websiteSchema()];
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content">
  <div class="home-hero">
    <h1>{ga ? 'Tapáil emoji chun é a chóipeáil' : 'Tap an emoji to copy it'}</h1>
  </div>
  <div class="home-sheet">
    <div class="page-main">
      <QuickGrid items={data.popular} verb={t(data.locale, 'copy')} />
      <RecentsStrip />
      <section class="home-categories" aria-labelledby="browse-heading">
        <h2 id="browse-heading">{ga ? 'Catagóirí' : 'Browse by category'}</h2>
        <div class="category-grid">
          {#each data.browsableCategories as cat (cat.route)}
            <a class="panel-card category-card" href={cat.route}>
              <span class="glyph" aria-hidden="true">{cat.glyph}</span>
              {cat.name}
            </a>
          {/each}
        </div>
      </section>
      {#if !ga}
        <Discovery />
        <a class="collections-link" href="/collections/">
          <span aria-hidden="true">🎉 🕯️ 🍕 🌧️</span>
          <strong>Hand-picked collections</strong>
          From Party Time to genuinely Irish Weather
        </a>
      {/if}
    </div>
  </div>
</main>

<style>
  .home-hero {
    background: var(--band);
    color: var(--band-ink);
    padding: 0.75rem var(--gutter) 3.1rem;
  }

  .home-hero h1 {
    max-width: var(--main-max);
    margin: 0 auto;
    color: inherit;
  }

  .home-sheet {
    margin-top: -1.75rem;
    padding-top: 0.1px;
    border-radius: 1.75rem 1.75rem 0 0;
    background: var(--bg-canvas);
  }

  .home-categories {
    display: grid;
    gap: 1rem;
  }

  .category-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.6rem;
  }

  .category-card {
    --tint: #ffe27a;
    min-height: 118px;
    padding: 0.9rem 0.4rem;
    gap: 0.6rem;
    align-content: center;
    background: color-mix(in oklab, var(--tint) var(--tint-mix), var(--bg-elevated));
    color: var(--text-strong);
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1.15;
    /* Long Irish names (Gníomhaíochtaí) must break inside a phone tile. */
    grid-template-columns: minmax(0, 1fr);
    overflow-wrap: anywhere;
    hyphens: auto;
  }

  @media (max-width: 359px) {
    .category-card {
      font-size: 0.8rem;
    }
  }

  .category-card .glyph {
    font-size: 40px;
  }

  .category-card:nth-child(2) {
    --tint: #ffd9ec;
  }
  .category-card:nth-child(3) {
    --tint: #ffc9a3;
  }
  .category-card:nth-child(4) {
    --tint: #ffb9ae;
  }
  .category-card:nth-child(5) {
    --tint: #b5e2fb;
  }
  .category-card:nth-child(6) {
    --tint: #c9efb4;
  }
  .category-card:nth-child(7) {
    --tint: #fff0a8;
  }
  .category-card:nth-child(8) {
    --tint: #d9cdfb;
  }
  .category-card:nth-child(9) {
    --tint: #cfd6e4;
  }

  .collections-link {
    display: grid;
    gap: 0.15rem;
    padding: 1.4rem;
    border-radius: var(--radius-card);
    background: var(--bg-soft);
    color: var(--text-body);
    text-decoration: none;
  }

  .collections-link span {
    font-size: 1.9rem;
  }

  .collections-link strong {
    font-size: 1.2rem;
    color: var(--text-strong);
  }

  @media (min-width: 900px) {
    .home-hero {
      padding-block: 1.5rem 4rem;
    }

    .category-grid {
      grid-template-columns: repeat(9, minmax(0, 1fr));
    }

    .category-card {
      min-height: 136px;
    }
  }
</style>

<script lang="ts">
  import { onMount } from 'svelte';
  import CategoryWall from '#lib/components/CategoryWall.svelte';
  import Mosaic from '#lib/components/Mosaic.svelte';
  import Recents from '#lib/components/Recents.svelte';
  import CollectionTile from '#lib/components/CollectionTile.svelte';
  import CompareTile from '#lib/components/CompareTile.svelte';
  import Discovery from '#lib/components/Discovery.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { organizationSchema, websiteSchema } from '#lib/utils/seo';
  import { warmUpSearchData } from '#lib/search/index';
  import { t } from '#lib/i18n/messages';
  import { CATEGORY_GLYPHS } from '#lib/data/popular';
  import { categoryShortName } from '#lib/i18n/category-short';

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
  const prefix = $derived(ga ? '/ga' : '');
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
  <h1 class="hero">{ga ? 'Aimsigh. Tapáil. Cóipeáilte.' : 'Find it. Tap it. It’s copied.'}</h1>
  <div class="board">
    <CategoryWall locale={data.locale} counts={data.counts} />
    <nav class="strip" aria-label={ga ? 'Tuilleadh' : 'More'}>
      <a href="{prefix}/categories/">{t(data.locale, 'allCategories')}</a>
      <a href="{prefix}/collections/">{t(data.locale, 'collectionsTitle')}</a>
      <a href="{prefix}/new/">{t(data.locale, 'newShort')}</a>
      <a href="{prefix}/compare/">{t(data.locale, 'compare')}</a>
    </nav>
    <div class="cq">
      <Recents />
      <Mosaic
        name={t(data.locale, 'popular')}
        sub={t(data.locale, 'tapToCopy')}
        items={data.popular}
        world="home"
      />
    </div>
  </div>
  <div class="cq">
    {#each data.walls as wall (wall.key)}
      <Mosaic
        name={categoryShortName(data.locale, wall.key)}
        sub="{data.counts[wall.key]} emoji"
        href="{prefix}/{wall.key}/"
        items={wall.items}
        deco={CATEGORY_GLYPHS[wall.key]}
        world={wall.key}
      />
    {/each}
  </div>
  {#if !ga}<Discovery />{/if}
  <div class="tiles">
    <a class="blk head" href="{prefix}/collections/"
      ><b>{t(data.locale, 'collectionsTitle')}</b><small
        >{ga ? 'Féach gach ceann' : `See all ${data.totals.collections}`} →</small
      ></a
    >
    {#each data.collections as c (c.slug)}<CollectionTile {...c} />{/each}
  </div>
  <div class="cmps">
    <a class="blk head" href="{prefix}/compare/"
      ><b>{ga ? 'Cé acu is ceart?' : 'Easily confused'}</b><small
        >{ga ? 'Féach gach ceann' : `See all ${data.totals.comparisons}`} →</small
      ></a
    >
    {#each data.comparisons as c (c.slug)}<CompareTile {...c} />{/each}
  </div>
</main>

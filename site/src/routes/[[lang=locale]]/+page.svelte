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
  const total = $derived(
    Object.values(data.counts)
      .reduce((sum, n) => sum + n, 0)
      .toLocaleString('en-IE')
  );
  const title = $derived(
    ga
      ? 'Emoji le cóipeáil agus greamú: cuardaigh gach emoji | emoj.ie'
      : 'Emoji copy and paste: search every emoji | emoj.ie'
  );
  const description = $derived(
    ga
      ? `Tapáil emoji chun é a chóipeáil. Cuardaigh ${total} emoji de réir ainm nó brí, le toin chraicinn, bratacha, cóid agus seacht stíl pictiúir.`
      : `Tap any emoji to copy it. Search ${total} emoji by name or meaning, with skin tones, flags, codes and seven picture styles.`
  );
  const canonicalUrl = $derived(ga ? 'https://emoj.ie/ga/' : 'https://emoj.ie/');
  const jsonLd = [organizationSchema(), websiteSchema()];
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content">
  <h1 class="hero">
    {ga ? 'Aimsigh emoji. Tapáil. Cóipeáilte.' : 'Find an emoji. Tap it. It’s copied.'}
  </h1>
  <div class="board">
    <CategoryWall locale={data.locale} counts={data.counts} />
    <nav class="strip" aria-label={ga ? 'Tuilleadh' : 'More'}>
      <a href="{prefix}/categories/">{t(data.locale, 'allCategories')}</a>
      <a href="{prefix}/collections/">{t(data.locale, 'collectionsTitle')}</a>
      <a href="{prefix}/new/">{t(data.locale, 'newShort')}</a>
      <a href="{prefix}/combine/">{t(data.locale, 'builder')}</a>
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
  <div class="picks">
    {#each data.walls as wall (wall.key)}
      <div class="cq">
        <Mosaic
          name={categoryShortName(data.locale, wall.key)}
          sub="{data.counts[wall.key]} emoji"
          href="{prefix}/{wall.key}/"
          items={wall.items}
          deco={CATEGORY_GLYPHS[wall.key]}
          world={wall.key}
        />
      </div>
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

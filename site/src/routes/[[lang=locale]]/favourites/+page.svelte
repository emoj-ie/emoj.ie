<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import CategoryWall from '#lib/components/CategoryWall.svelte';
  import Mosaic from '#lib/components/Mosaic.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import { getFavorites } from '#lib/state/favorites.svelte';
  import { loadSearchData } from '#lib/search/index';
  import type { Tile } from '#lib/data/tiles';
  import { t } from '#lib/i18n/messages';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  // Favourites live on this device only, so the list is filled in here.
  let items = $state.raw<Tile[] | null>(null);

  // Again when the language changes: the page is the same component.
  $effect(() => {
    const wanted = data.locale;
    loadSearchData(wanted)
      .then((entries) => {
        if (wanted !== data.locale) return;
        const byHex = new Map(entries.map((e) => [String(e.hexLower), e]));
        items = getFavorites().flatMap((hex): Tile[] => {
          const e = byHex.get(hex);
          if (!e) return [];
          const group = String(e.group);
          const picture = group === 'extras-openmoji' ? 2 : /^(extras|flags)/.test(group) ? 1 : 0;
          return [[String(e.emoji), hex, String(e.annotation), String(e.slug), picture]];
        });
      })
      .catch(() => (items ??= []));
  });
</script>

<SeoHead
  title="{t(data.locale, 'favourites')} | emoj.ie"
  description={ga ? 'Na emoji a shábháil tú.' : 'The emoji you saved, on this device.'}
  canonicalUrl="https://emoj.ie{ga ? '/ga' : ''}/favourites/"
  noindex
/>

<main id="main-content" class="w-travel-places">
  <Poster
    title={t(data.locale, 'favourites')}
    sub={ga ? 'Sábháilte ar an ngléas seo' : 'Saved on this device'}
    glyph="💛"
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: t(data.locale, 'favourites') },
    ]}
  />
  <div class="cq favourites">
    {#if items?.length}
      <Mosaic
        {items}
        name="{items.length} emoji"
        sub={t(data.locale, 'tapToCopy')}
        world="travel-places"
      />
    {:else if items}
      <p class="say">
        {ga
          ? 'Níl aon cheann agat fós. Oscail emoji agus tapáil an croí.'
          : 'None yet. Open any emoji and tap the heart to keep it here.'}
      </p>
    {/if}
  </div>
  <CategoryWall locale={data.locale} />
</main>

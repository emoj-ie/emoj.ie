<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import CategoryWall from '#lib/components/CategoryWall.svelte';
  import { flow } from '#lib/data/fit';
  import Icon from '#lib/components/Icon.svelte';
  import Mosaic from '#lib/components/Mosaic.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import Rail from '#lib/components/Rail.svelte';
  import { organizationSchema, categoryPageSchema } from '#lib/utils/seo';
  import { t } from '#lib/i18n/messages';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const loc = $derived(data.locale);
  const categoryTitle = $derived(data.category.name);
  const title = $derived(
    loc === 'ga'
      ? `${categoryTitle} — ${data.totalCount} emoji le cóipeáil | emoj.ie`
      : `${categoryTitle} emoji — browse & copy all ${data.totalCount} | emoj.ie`
  );
  const canonicalUrl = $derived(`${SITE_URL}${data.category.route}`);

  const breadcrumbItems = $derived([
    { label: t(loc, 'breadcrumbHome'), href: loc === 'ga' ? '/ga/' : '/' },
    { label: t(loc, 'categories'), href: `${loc === 'ga' ? '/ga' : ''}/categories/` },
    { label: categoryTitle },
  ]);
  const world = $derived(data.glyph ? data.category.key : 'extra');

  const jsonLd = $derived([organizationSchema(), categoryPageSchema(data.category)]);
  const grid = $derived(flow(data.subgroups.map((sg) => sg.items.length)));
</script>

<SeoHead
  {title}
  alternates={data.alternates}
  description={data.category.description}
  {canonicalUrl}
  noindex={data.category.noindex}
  {jsonLd}
/>

<main id="main-content" class="split w-{world}">
  <div class="side">
    <div class="in">
      <Poster
        title={categoryTitle}
        sub={data.pictures
          ? `${data.totalCount} ${t(loc, 'pictures')}`
          : `${data.totalCount} emoji`}
        glyph={data.glyph}
        crumbs={breadcrumbItems}
      />
      <Rail
        items={data.subgroups.map((sg) => ({
          href: `#${sg.key}`,
          glyph: sg.items[0][0],
          picture: sg.items[0][4] ? sg.items[0][1] : '',
          name: sg.name,
          count: sg.items.length,
        }))}
      />
      <CategoryWall locale={loc} except={data.category.key} class="mini" />
    </div>
  </div>
  <div class="cq">
    <div class="flow">
      {#each data.subgroups as sg, i (sg.key)}
        <Mosaic
          id={sg.key}
          name={sg.name}
          sub="{sg.items.length} emoji →"
          href={sg.route}
          items={sg.items}
          {world}
          deco={sg.items[0][4] ? '' : sg.items[0][0]}
          pictures={data.pictures}
          span={grid.widths[i]}
        />
      {/each}
      {#if grid.end}
        <a class="end" href="{loc === 'ga' ? '/ga' : ''}/categories/" style="--fe:span {grid.end}"
          >{t(loc, 'allCategories')}<Icon name="arrow" /></a
        >
      {/if}
    </div>
    <CategoryWall locale={loc} counts={data.counts} except={data.category.key} class="pn" />
  </div>
</main>

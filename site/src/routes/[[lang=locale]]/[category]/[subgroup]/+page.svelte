<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { flow } from '#lib/data/fit';
  import Icon from '#lib/components/Icon.svelte';
  import Mosaic from '#lib/components/Mosaic.svelte';
  import Names from '#lib/components/Names.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import Rail from '#lib/components/Rail.svelte';
  import { fitting, organizationSchema } from '#lib/utils/seo';
  import { t } from '#lib/i18n/messages';
  import { categoryName, subgroupName } from '#lib/i18n/taxonomy';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const loc = $derived(data.locale);
  const categoryTitle = $derived(categoryName(loc, data.parentCategory.key));
  const subgroupTitle = $derived(subgroupName(loc, data.subgroup.key));
  const title = $derived(
    loc === 'ga'
      ? fitting(
          `${subgroupTitle} — ${data.items.length} emoji le cóipeáil | emoj.ie`,
          `${subgroupTitle} — ${data.items.length} emoji | emoj.ie`
        )
      : `${subgroupTitle} emoji — copy all ${data.items.length} | emoj.ie`
  );
  const canonicalUrl = $derived(`${SITE_URL}${data.subgroup.route}`);

  const breadcrumbItems = $derived([
    { label: t(loc, 'breadcrumbHome'), href: loc === 'ga' ? '/ga/' : '/' },
    { label: t(loc, 'categories'), href: `${loc === 'ga' ? '/ga' : ''}/categories/` },
    { label: categoryTitle, href: data.parentCategory.route },
    { label: subgroupTitle },
  ]);

  const jsonLd = [organizationSchema()];
  const grid = $derived(flow(data.next.map((sg) => sg.items.length)));
</script>

<SeoHead
  {title}
  alternates={data.alternates}
  description={data.subgroup.description}
  {canonicalUrl}
  noindex={data.subgroup.noindex}
  {jsonLd}
/>

<main id="main-content" class="split w-{data.world}">
  <div class="side">
    <div class="in">
      <Poster
        title={subgroupTitle}
        sub="{data.items.length} emoji"
        glyph={data.items[0][4] ? '' : data.items[0][0]}
        crumbs={breadcrumbItems}
      />
      <Rail items={data.siblings} current={data.subgroup.route} />
    </div>
  </div>
  <div class="cq">
    <Names
      items={data.items}
      world={data.world}
      pictures={data.pictures}
      end={{ name: categoryTitle, href: data.parentCategory.route }}
    />
    <div class="flow">
      {#each data.next as sg, i (sg.href)}
        <Mosaic
          name={sg.name}
          sub="{sg.count} emoji →"
          href={sg.href}
          items={sg.items}
          world={data.world}
          deco={sg.items[0][4] ? '' : sg.items[0][0]}
          pictures={data.pictures}
          span={grid.widths[i]}
        />
      {/each}
      {#if grid.end}
        <a class="end" href={data.parentCategory.route} style="--fe:span {grid.end}"
          >{categoryTitle}<Icon name="arrow" /></a
        >
      {/if}
    </div>
  </div>
</main>

<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import Glyph from '#lib/components/Glyph.svelte';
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
    { label: categoryTitle },
  ]);

  // Breadcrumb JSON-LD is rendered by the Breadcrumbs component
  const jsonLd = $derived([organizationSchema(), categoryPageSchema(data.category)]);
</script>

<SeoHead
  {title}
  alternates={data.alternates}
  description={data.category.description}
  {canonicalUrl}
  noindex={data.category.noindex}
  {jsonLd}
/>

<Breadcrumbs items={breadcrumbItems} />

<main id="main-content" class="page-main">
  <h1>{categoryTitle}</h1>
  <div class="subgroups">
    {#each data.subgroups as sg (sg.key)}
      <a class="panel-card subgroup-card" href={sg.route}>
        <span class="subgroup-preview" aria-hidden="true">
          {#each sg.preview as item (item.assetHex)}<Glyph {item} size={30} />{/each}
        </span>
        <span class="subgroup-name">{sg.name}</span>
        <span class="subgroup-count">{sg.totalCount} emoji</span>
      </a>
    {/each}
  </div>
  <nav class="sibling-nav" aria-label={loc === 'ga' ? 'Catagóirí eile' : 'More categories'}>
    <h2>{loc === 'ga' ? 'Catagóirí eile' : 'More categories'}</h2>
    <ul class="chips">
      {#each data.siblings as sib (sib.route)}
        <li><a href={sib.route}>{sib.name}</a></li>
      {/each}
    </ul>
  </nav>
</main>

<style>
  .subgroups {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 0.75rem;
  }

  @media (min-width: 720px) {
    .subgroups {
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      gap: 1rem;
    }
  }

  .subgroup-card {
    padding: 1.1rem 1rem 1rem;
    justify-items: start;
    align-content: start;
    text-align: start;
    background: var(--bg-soft);
  }

  .subgroup-preview {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 0.2rem;
    height: 40px;
    align-items: center;
    overflow: hidden;
  }

  .subgroup-name {
    margin-top: 0.5rem;
    font-weight: 700;
    line-height: 1.2;
    color: var(--text-strong);
  }

  .subgroup-count {
    font-size: 0.85rem;
    color: var(--text-muted);
  }

  .sibling-nav {
    display: grid;
    gap: 0.9rem;
    margin-top: 1.5rem;
  }
</style>

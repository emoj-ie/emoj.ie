<script lang="ts">
  import SeoHead from '$lib/components/SeoHead.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import EmojiImage from '$lib/components/EmojiImage.svelte';
  import { organizationSchema, categoryPageSchema } from '$lib/utils/seo';
  import { humanize } from '$lib/utils/copy-formats';
  import { t } from '$lib/i18n/messages';
  import { categoryNameGa, subgroupNameGa } from '$lib/i18n/taxonomy-ga';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const loc = $derived(data.locale);
  const categoryTitle = $derived(
    loc === 'ga'
      ? (categoryNameGa(data.category.key) ?? humanize(data.category.key))
      : humanize(data.category.key)
  );
  const subgroupName = (key: string) =>
    loc === 'ga' ? (subgroupNameGa(key) ?? humanize(key)) : humanize(key);
  const catNameOf = (key: string) =>
    loc === 'ga' ? (categoryNameGa(key) ?? humanize(key)) : humanize(key);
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
  <section class="panel-shell home-emoji-shell">
    <h1 class="visually-hidden">{categoryTitle}</h1>
    <div class="panel-grid panel-grid-balanced">
      {#each data.subgroups as sg (sg.key)}
        <a class="panel-card panel-card-link" href={sg.route} aria-label={subgroupName(sg.key)}>
          <span class="panel-card-title">
            {sg.previewEmoji ? sg.previewEmoji.emoji : ''}
            {subgroupName(sg.key)}
          </span>
          <span class="panel-card-hero" aria-hidden="true">
            {#if sg.previewEmoji}
              <EmojiImage
                hex={sg.previewEmoji.assetHex}
                annotation={sg.previewEmoji.annotation}
                size={56}
                useLocal={sg.previewEmoji.useLocalAsset}
                emoji={sg.previewEmoji.emoji}
                loading="eager"
              />
            {/if}
          </span>
        </a>
      {/each}
    </div>
  </section>
  <nav class="sibling-nav" aria-label={loc === 'ga' ? 'Catagóirí eile' : 'More categories'}>
    <h2>{loc === 'ga' ? 'Catagóirí eile' : 'More categories'}</h2>
    <ul>
      {#each data.siblings as sib (sib.key)}
        <li><a href={sib.route}>{catNameOf(sib.key)}</a></li>
      {/each}
    </ul>
  </nav>
</main>

<style>
  .sibling-nav {
    margin-top: 1.5rem;
  }
</style>

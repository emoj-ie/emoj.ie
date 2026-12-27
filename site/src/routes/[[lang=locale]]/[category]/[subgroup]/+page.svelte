<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import EmojiGrid from '#lib/components/EmojiGrid.svelte';
  import { organizationSchema } from '#lib/utils/seo';
  import { t } from '#lib/i18n/messages';
  import { categoryName, subgroupName } from '#lib/i18n/taxonomy';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const loc = $derived(data.locale);
  const categoryTitle = $derived(categoryName(loc, data.parentCategory.key));
  const subgroupTitle = $derived(subgroupName(loc, data.subgroup.key));
  const title = $derived(
    loc === 'ga'
      ? `${subgroupTitle} — ${data.gridEmojis.length} emoji le cóipeáil | emoj.ie`
      : `${subgroupTitle} emoji — copy all ${data.gridEmojis.length} | emoj.ie`
  );
  const canonicalUrl = $derived(`${SITE_URL}${data.subgroup.route}`);

  const breadcrumbItems = $derived([
    { label: t(loc, 'breadcrumbHome'), href: loc === 'ga' ? '/ga/' : '/' },
    { label: categoryTitle, href: data.parentCategory.route },
    { label: subgroupTitle },
  ]);

  const jsonLd = [organizationSchema()];
</script>

<SeoHead
  {title}
  alternates={data.alternates}
  description={data.subgroup.description}
  {canonicalUrl}
  noindex={data.subgroup.noindex}
  {jsonLd}
/>

<Breadcrumbs items={breadcrumbItems} />

<main id="main-content" class="page-main">
  <header class="page-header">
    <h1>{subgroupTitle}</h1>
    <p class="page-subline">{data.gridEmojis.length} emoji</p>
  </header>
  <EmojiGrid emojis={data.gridEmojis} />
</main>

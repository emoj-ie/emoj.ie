<script lang="ts">
  import SeoHead from '$lib/components/SeoHead.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import EmojiGrid from '$lib/components/EmojiGrid.svelte';
  import { organizationSchema } from '$lib/utils/seo';
  import { humanize } from '$lib/utils/copy-formats';
  import { t } from '$lib/i18n/messages';
  import { categoryNameGa, subgroupNameGa } from '$lib/i18n/taxonomy-ga';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const loc = $derived(data.locale);
  const categoryTitle = $derived(
    loc === 'ga'
      ? (categoryNameGa(data.parentCategory.key) ?? humanize(data.parentCategory.key))
      : humanize(data.parentCategory.key)
  );
  const subgroupTitle = $derived(
    loc === 'ga'
      ? (subgroupNameGa(data.subgroup.key) ?? humanize(data.subgroup.key))
      : humanize(data.subgroup.key)
  );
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
  <section class="subgroup">
    <h1 class="visually-hidden">{subgroupTitle} Emojis</h1>
    <EmojiGrid emojis={data.gridEmojis} />
  </section>
</main>

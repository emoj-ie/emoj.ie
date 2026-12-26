<script lang="ts">
  import { onMount } from 'svelte';
  import { track } from '$lib/analytics';

  import SeoHead from '$lib/components/SeoHead.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import EmojiGrid from '$lib/components/EmojiGrid.svelte';
  import { organizationSchema, webPageSchema } from '$lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  // Keep the emoji out of the <title> (plain-text SERP noise) but in the h1.
  const plainTitle = $derived(data.title.replace(/\p{Extended_Pictographic}+/gu, '').trim());
  const title = $derived(`${plainTitle} — emoji collection`);
  const canonicalUrl = $derived(`${SITE_URL}/collections/${data.slug}/`);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, data.blurb, canonicalUrl)]);

  onMount(() => {
    track('collection-view', { slug: data.slug });
  });
</script>

<SeoHead {title} description={data.blurb} {canonicalUrl} {jsonLd} />

<Breadcrumbs
  items={[
    { label: 'Home', href: '/' },
    { label: 'Collections', href: '/collections/' },
    { label: plainTitle },
  ]}
/>

<main id="main-content" class="page-main">
  <header class="page-header">
    <h1>{data.title}</h1>
    <p class="page-intro">{data.blurb}</p>
    <p class="page-subline">{data.gridEmojis.length} emoji · Enter copies, Shift+Enter opens</p>
  </header>

  <EmojiGrid emojis={data.gridEmojis} />
</main>

<script lang="ts">
  import SeoHead from '$lib/components/SeoHead.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import EmojiGrid from '$lib/components/EmojiGrid.svelte';
  import { organizationSchema, webPageSchema } from '$lib/utils/seo';
  import { versionTitle, versionIntro, VERSION_YEARS } from '$lib/data/version-info';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const title = $derived(versionTitle(data.version));
  const intro = $derived(versionIntro(data.version, data.gridEmojis.length));
  const description = $derived(intro);
  const canonicalUrl = $derived(`${SITE_URL}/new/emoji-${data.version.replace('.', '-')}/`);
  const year = $derived(VERSION_YEARS[data.version]);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, intro, canonicalUrl)]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} />

<Breadcrumbs
  items={[
    { label: 'Home', href: '/' },
    { label: "What's new", href: '/new/' },
    { label: `Emoji ${data.version}` },
  ]}
/>

<main id="main-content" class="page-main">
  <header class="page-header">
    <h1>New emoji in Emoji {data.version}</h1>
    <p class="page-intro">{intro}</p>
    {#if year}
      <p class="page-subline">{data.gridEmojis.length} emojis · released {year}</p>
    {/if}
  </header>

  <EmojiGrid emojis={data.gridEmojis} />
</main>

<style>
  .page-header {
    display: grid;
    gap: 0.4rem;
    margin-bottom: 1.25rem;
  }

  .page-intro {
    color: var(--text-body, #333);
    max-width: 60ch;
  }

  .page-subline {
    font-size: 0.85rem;
    color: var(--text-muted, #888);
  }
</style>

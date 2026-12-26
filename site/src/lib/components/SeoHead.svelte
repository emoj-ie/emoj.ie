<script lang="ts">
  /**
   * Per-page <head> tags: title, description, canonical, robots, OG/Twitter
   * cards, and JSON-LD. Replaces the head section of astro-site BaseLayout.
   */
  let {
    title,
    description,
    canonicalUrl,
    ogImage = '',
    ogImageWidth = 0,
    ogImageHeight = 0,
    noindex = false,
    jsonLd = [],
    alternates = null,
  }: {
    title: string;
    description: string;
    canonicalUrl: string;
    ogImage?: string;
    ogImageWidth?: number;
    ogImageHeight?: number;
    noindex?: boolean;
    jsonLd?: object[];
    /** Locale counterpart paths (site-relative). x-default points at EN. */
    alternates?: { en: string; ga: string } | null;
  } = $props();

  const siteUrl = 'https://emoj.ie';
  // Pages without a card of their own share the committed brand card.
  const image = $derived(ogImage || `${siteUrl}/og/default.png`);
  const imageWidth = $derived(ogImage ? ogImageWidth : 1200);
  const imageHeight = $derived(ogImage ? ogImageHeight : 630);

  const jsonLdHtml = $derived(
    jsonLd
      .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}<\/script>`)
      .join('\n')
  );
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonicalUrl} />

  {#if alternates}
    <link rel="alternate" hreflang="en" href="{siteUrl}{alternates.en}" />
    <link rel="alternate" hreflang="ga" href="{siteUrl}{alternates.ga}" />
    <link rel="alternate" hreflang="x-default" href="{siteUrl}{alternates.en}" />
  {/if}

  <!-- Indexable pages opt into large image previews (Discover/results). -->
  <meta
    name="robots"
    content={noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}
  />

  <meta property="og:type" content="website" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonicalUrl} />
  <meta property="og:image" content={image} />
  {#if imageWidth && imageHeight}
    <meta property="og:image:width" content={String(imageWidth)} />
    <meta property="og:image:height" content={String(imageHeight)} />
  {/if}

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={image} />

  {@html jsonLdHtml}
</svelte:head>

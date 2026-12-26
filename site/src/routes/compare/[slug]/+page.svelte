<script lang="ts">
  import SeoHead from '$lib/components/SeoHead.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import EmojiImage from '$lib/components/EmojiImage.svelte';
  import { organizationSchema, webPageSchema } from '$lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const title = $derived(`${data.title}: the difference | emoj.ie`);
  const description = $derived(
    `${data.a.emoji} ${data.a.annotation} or ${data.b.emoji} ${data.b.annotation}? The visual difference and when to use each.`
  );
  const canonicalUrl = $derived(`${SITE_URL}/compare/${data.slug}/`);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, description, canonicalUrl)]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} />

<Breadcrumbs
  items={[
    { label: 'Home', href: '/' },
    { label: 'Compare', href: '/compare/' },
    { label: data.title },
  ]}
/>

<main id="main-content" class="page-main">
  <article class="compare-page">
    <header class="page-header">
      <h1>{data.a.emoji} or {data.b.emoji}? {data.title}</h1>
    </header>

    <section class="detail-section" aria-labelledby="difference-heading">
      <h2 id="difference-heading">What’s the difference?</h2>
      <p class="meaning-text compare-difference">{data.difference}</p>
    </section>

    <div class="compare-sides">
      {#each [data.a, data.b] as sideEntry (sideEntry.hexLower)}
        <section class="detail-section compare-side" aria-label={sideEntry.annotation}>
          <div class="compare-hero">
            <EmojiImage
              hex={sideEntry.assetHex}
              annotation={sideEntry.annotation}
              size={72}
              useLocal={sideEntry.useLocalAsset}
              emoji={sideEntry.emoji}
            />
          </div>
          <h3 class="compare-name">{sideEntry.annotation}</h3>
          <p class="meaning-text">{sideEntry.meaning}</p>
          <a class="hit-target compare-link" href={sideEntry.detailRoute}
            >Copy {sideEntry.emoji} &amp; full details</a
          >
        </section>
      {/each}
    </div>
  </article>
</main>

<style>
  .compare-page {
    max-width: 44rem;
    margin: 0 auto;
  }

  .compare-sides {
    display: grid;
    gap: var(--space-4, 1rem);
    grid-template-columns: 1fr;
  }

  @media (min-width: 640px) {
    .compare-sides {
      grid-template-columns: 1fr 1fr;
    }
  }

  .compare-hero {
    display: grid;
    place-items: center;
    padding: var(--space-3, 0.75rem) 0;
  }

  .compare-name {
    text-align: center;
    margin: 0 0 var(--space-2, 0.5rem);
  }

  .compare-link {
    display: inline-block;
  }
</style>

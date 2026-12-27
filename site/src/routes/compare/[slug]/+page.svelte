<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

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
          <span class="glyph compare-hero" aria-hidden="true">{sideEntry.emoji}</span>
          <h3 class="compare-name">{sideEntry.annotation}</h3>
          <p class="meaning-text">{sideEntry.meaning}</p>
          <a class="copy-btn compare-link" href={sideEntry.detailRoute}>Copy {sideEntry.emoji}</a>
        </section>
      {/each}
    </div>
  </article>
</main>

<style>
  .compare-page {
    display: grid;
    gap: 1.75rem;
  }

  .detail-section {
    display: grid;
    gap: 0.6rem;
  }

  .compare-difference {
    max-width: 62ch;
    font-size: 1.15rem;
  }

  .compare-sides {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    gap: 0.75rem;
  }

  .compare-side {
    justify-items: start;
    align-content: start;
    padding: 1.5rem;
    border-radius: 28px;
    background: var(--bg-soft);
  }

  .compare-hero {
    font-size: 6rem;
  }

  .compare-name {
    font-size: 1.35rem;
  }

  .compare-name::first-letter {
    text-transform: uppercase;
  }

  .compare-link {
    margin-top: 0.5rem;
    text-decoration: none;
  }
</style>

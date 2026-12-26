<script lang="ts">
  import SeoHead from '$lib/components/SeoHead.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import { organizationSchema, webPageSchema } from '$lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const title = 'Emoji collections';
  const description =
    'Hand-picked emoji for every occasion — parties, cozy nights, spooky season and genuinely Irish weather. Browse, copy, enjoy.';
  const canonicalUrl = `${SITE_URL}/collections/`;
  const jsonLd = [organizationSchema(), webPageSchema(title, description, canonicalUrl)];
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} />

<Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Collections' }]} />

<main id="main-content" class="page-main">
  <header class="page-header">
    <h1>Collections</h1>
    <p class="page-intro">
      Hand-picked emoji for every occasion. Each one copy-ready, no scrolling through 4,000
      strangers.
    </p>
  </header>

  <div class="collection-cards">
    {#each data.collections as c (c.slug)}
      <a class="collection-card" href="/collections/{c.slug}/">
        <span class="collection-preview" aria-hidden="true">
          {#each c.preview as p (p.annotation)}<span>{p.emoji}</span>{/each}
        </span>
        <h2>{c.title}</h2>
        <p class="collection-blurb">{c.blurb}</p>
        <span class="collection-count">{c.count} emoji</span>
      </a>
    {/each}
  </div>
</main>

<style>
  .collection-cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
    gap: 1rem;
  }

  .collection-card {
    display: grid;
    gap: 0.45rem;
    align-content: start;
    padding: 1.1rem 1.2rem;
    border: var(--border-chunky, 3px) solid var(--border-soft);
    border-radius: var(--radius-card, 20px);
    background: var(--bg-elevated);
    color: inherit;
    text-decoration: none;
    box-shadow: var(--shadow-xs);
    transition:
      transform 240ms var(--spring-bounce),
      box-shadow 170ms ease,
      border-color 170ms ease;
  }

  .collection-card:hover {
    transform: translateY(-3px) scale(1.02);
    box-shadow: var(--shadow-sm);
    border-color: var(--pop-mint, #3ec6a8);
  }

  .collection-preview {
    font-size: 1.8rem;
    letter-spacing: 0.2rem;
    line-height: 1;
  }

  .collection-card h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.2rem;
    color: var(--text-strong);
  }

  .collection-blurb {
    margin: 0;
    color: var(--text-body);
    font-size: 0.92rem;
  }

  .collection-count {
    color: var(--text-muted);
    font-size: 0.82rem;
  }
</style>

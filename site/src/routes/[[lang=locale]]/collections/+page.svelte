<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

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
        <h2>{c.title.replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').trim()}</h2>
        <p class="collection-blurb">{c.blurb}</p>
        <span class="collection-count">{c.count} emoji</span>
      </a>
    {/each}
  </div>
</main>

<style>
  .collection-cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
    gap: 0.75rem;
  }

  .collection-card {
    display: grid;
    align-content: start;
    gap: 0.4rem;
    padding: 1.4rem;
    border-radius: var(--radius-card);
    background: var(--bg-soft);
    color: var(--text-body);
    text-decoration: none;
    transition: transform 240ms var(--spring-bounce);
  }

  .collection-card:hover {
    transform: translateY(-3px);
  }

  .collection-preview {
    display: flex;
    gap: 0.35rem;
    margin-bottom: 0.4rem;
    font: 2.5rem/1.15 var(--font-emoji);
  }

  .collection-count {
    color: var(--text-muted);
    font-size: 0.9rem;
  }
</style>

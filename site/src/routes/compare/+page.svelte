<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const title = 'Emoji comparisons — which one do I use? | emoj.ie';
  const description =
    'Commonly confused emoji, told apart: the visual difference and when to use each.';
  const canonicalUrl = `${SITE_URL}/compare/`;
  const jsonLd = [organizationSchema(), webPageSchema(title, description, canonicalUrl)];
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} />

<Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Compare' }]} />

<main id="main-content" class="page-main">
  <header class="page-header">
    <h1>Which emoji do I use?</h1>
    <p class="page-intro">{description}</p>
  </header>
  <ul class="compare-list">
    {#each data.comparisons as c (c.slug)}
      <li>
        <a href="/compare/{c.slug}/"
          ><span class="glyph" aria-hidden="true">{c.aEmoji} {c.bEmoji}</span>{c.title}</a
        >
      </li>
    {/each}
  </ul>
</main>

<style>
  .compare-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr));
    gap: 0.6rem;
  }

  .compare-list a {
    display: flex;
    align-items: center;
    gap: 1rem;
    min-height: 76px;
    padding: 0.5rem 1.2rem;
    border-radius: var(--radius-card);
    background: var(--bg-soft);
    font-weight: 600;
    line-height: 1.25;
    text-decoration: none;
  }

  .compare-list a:hover {
    background: var(--bg-press);
  }

  .compare-list .glyph {
    flex: none;
    font-size: 2rem;
  }
</style>

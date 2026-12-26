<script lang="ts">
  import SeoHead from '$lib/components/SeoHead.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import { organizationSchema, webPageSchema } from '$lib/utils/seo';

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
        <a class="hit-target" href="/compare/{c.slug}/">{c.aEmoji} vs {c.bEmoji} — {c.title}</a>
      </li>
    {/each}
  </ul>
</main>

<style>
  .compare-list {
    list-style: none;
    padding: 0;
    display: grid;
    gap: var(--space-2, 0.5rem);
    max-width: 44rem;
    margin: 0 auto;
  }
</style>

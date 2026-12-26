<script lang="ts">
  import SeoHead from '$lib/components/SeoHead.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import EmojiImage from '$lib/components/EmojiImage.svelte';
  import { organizationSchema, webPageSchema } from '$lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const title = 'New emoji by version — every Emoji release | emoj.ie';
  const description =
    'Every Unicode Emoji release, newest first: what landed in each version, with the full list of new emojis to copy.';
  const canonicalUrl = `${SITE_URL}/new/`;
  const jsonLd = [organizationSchema(), webPageSchema(title, description, canonicalUrl)];
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} />

<Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: "What's new" }]} />

<main id="main-content" class="page-main">
  <header class="page-header">
    <h1>New emoji by version</h1>
    <p class="page-intro">
      Every Emoji release, newest first. Each version page lists everything that landed, ready to
      copy.
    </p>
  </header>

  <section class="version-list">
    {#each data.versions as entry (entry.version)}
      <a href="/new/{entry.slug}/" class="version-card">
        <div class="version-card-head">
          <h2>Emoji {entry.version}</h2>
          <span class="version-meta">
            {#if entry.year}{entry.year} ·
            {/if}{entry.count} emojis
          </span>
        </div>
        <div class="version-preview" aria-hidden="true">
          {#each entry.preview as item (item.hexLower)}
            <EmojiImage
              hex={item.assetHex}
              annotation={item.annotation}
              size={32}
              useLocal={item.useLocalAsset}
              emoji={item.emoji}
            />
          {/each}
        </div>
      </a>
    {/each}
  </section>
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

  .version-list {
    display: grid;
    gap: 0.75rem;
  }

  .version-card {
    display: grid;
    gap: 0.5rem;
    padding: 0.9rem 1rem;
    border: 1px solid var(--border-subtle, #eee);
    border-radius: 0.6rem;
    text-decoration: none;
    color: var(--text-body, #333);
    background: var(--bg-surface, #fff);
    transition: background-color 0.12s ease;
  }

  .version-card:hover {
    background: var(--bg-hover, #f5f5f5);
  }

  .version-card-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .version-card-head h2 {
    font-size: 1.1rem;
    color: var(--text-strong);
  }

  .version-meta {
    font-size: 0.85rem;
    color: var(--text-muted, #888);
    white-space: nowrap;
  }

  .version-preview {
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
  }
</style>

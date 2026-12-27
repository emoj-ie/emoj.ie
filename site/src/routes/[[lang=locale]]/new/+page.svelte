<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import Glyph from '#lib/components/Glyph.svelte';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  import { t } from '#lib/i18n/messages';

  const ga = $derived(data.locale === 'ga');
  const title = $derived(
    ga
      ? 'Emoji nua de réir leagain | emoj.ie'
      : 'New emoji by version — every Emoji release | emoj.ie'
  );
  const description = $derived(
    ga
      ? 'Gach eisiúint Emoji, an ceann is nuaí ar dtús. Gach leagan réidh le cóipeáil.'
      : 'Every Emoji release, newest first: what landed in each version, ready to copy.'
  );
  const canonicalUrl = $derived(ga ? 'https://emoj.ie/ga/new/' : 'https://emoj.ie/new/');
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, description, canonicalUrl)]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<Breadcrumbs
  items={[
    { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
    { label: t(data.locale, 'whatsNew') },
  ]}
/>

<main id="main-content" class="page-main">
  <header class="page-header">
    <h1>{ga ? 'Emoji nua de réir leagain' : 'New emoji by version'}</h1>
    <p class="page-intro">
      {ga
        ? 'Gach eisiúint Emoji, an ceann is nuaí ar dtús. Tá gach a tháinig i ngach leagan réidh le cóipeáil.'
        : 'Every Emoji release, newest first. Each version page lists everything that landed, ready to copy.'}
    </p>
  </header>

  <section class="version-list">
    {#each data.versions as entry (entry.version)}
      <a href="{ga ? '/ga' : ''}/new/{entry.slug}/" class="version-card">
        <div class="version-card-head">
          <h2>Emoji {entry.version}</h2>
          <span class="version-meta">
            {#if entry.year}{`${entry.year} · `}{/if}{entry.count}
            {t(data.locale, 'emojisCount')}
          </span>
        </div>
        <div class="version-preview" aria-hidden="true">
          {#each entry.preview as item (item.hexLower)}
            <Glyph {item} size={30} />
          {/each}
        </div>
      </a>
    {/each}
  </section>
</main>

<style>
  .version-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr));
    gap: 0.75rem;
  }

  .version-card {
    display: grid;
    gap: 0.6rem;
    padding: 1.2rem 1.4rem;
    border-radius: var(--radius-card);
    background: var(--bg-soft);
    text-decoration: none;
  }

  .version-card:hover {
    background: var(--bg-press);
  }

  .version-card-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .version-meta {
    color: var(--text-body);
    font-size: 0.9rem;
    white-space: nowrap;
  }

  .version-preview {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 0.3rem;
    height: 40px;
    align-items: center;
    overflow: hidden;
  }
</style>

<script lang="ts">
  /**
   * Accessible breadcrumb navigation with JSON-LD BreadcrumbList schema.
   * Port of astro-site Breadcrumbs.astro (inline JSON-LD behavior kept).
   */
  import { breadcrumbSchema } from '#lib/utils/seo';

  interface BreadcrumbItem {
    label: string;
    href?: string;
  }

  let { items }: { items: BreadcrumbItem[] } = $props();

  const SITE_URL = 'https://emoj.ie';

  const schemaItems = $derived(
    items
      .filter((item) => item.href)
      .map((item) => ({
        name: item.label,
        url: item.href!.startsWith('http') ? item.href! : `${SITE_URL}${item.href}`,
      }))
  );

  const jsonLdHtml = $derived(
    schemaItems.length > 0
      ? `<script type="application/ld+json">${JSON.stringify(breadcrumbSchema(schemaItems))}<\/script>`
      : ''
  );
</script>

<nav class="breadcrumbs" aria-label="Breadcrumb">
  <ol>
    {#each items as item, index (item.label)}
      <li>
        {#if index === items.length - 1}
          <span aria-current="page">{item.label}</span>
        {:else if item.href}
          <a class="hit-target" href={item.href}>{item.label}</a>
        {:else}
          <span>{item.label}</span>
        {/if}
      </li>
    {/each}
  </ol>
</nav>

{#if jsonLdHtml}
  {@html jsonLdHtml}
{/if}

<style>
  .breadcrumbs {
    padding-top: 1.1rem;
    font-size: 0.95rem;
    color: var(--text-muted);
  }

  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.1rem 0.45rem;
  }

  li:not(:last-child)::after {
    content: '/' / '';
    margin-left: 0.45rem;
    opacity: 0.6;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }

  li > * {
    display: inline-block;
  }

  li > *::first-letter {
    text-transform: uppercase;
  }

  [aria-current='page'] {
    color: var(--text-strong);
    font-weight: 600;
  }
</style>

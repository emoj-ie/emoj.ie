<script lang="ts">
  /**
   * Accessible breadcrumb navigation with JSON-LD BreadcrumbList schema.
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
          <a href={item.href}>{item.label}</a>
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

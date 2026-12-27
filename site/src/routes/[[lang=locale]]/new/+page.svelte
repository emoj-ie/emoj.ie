<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import Glyph from '#lib/components/Glyph.svelte';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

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

<main id="main-content" class="w-food-drink">
  <Poster
    title={ga ? 'Emoji nua' : 'What’s new'}
    sub={ga
      ? 'Gach eisiúint Emoji, an ceann is nuaí ar dtús.'
      : 'Every Emoji release, newest first.'}
    glyph="✨"
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: t(data.locale, 'whatsNew') },
    ]}
  />
  <div class="tiles five">
    {#each data.versions as entry (entry.version)}
      <a href="{ga ? '/ga' : ''}/new/{entry.slug}/" class="blk col version-card"
        ><b>Emoji {entry.version}</b><small
          >{#if entry.year}{`${entry.year} · `}{/if}{entry.count}</small
        ><span class="q e" aria-hidden="true"
          >{#each entry.preview as tile (tile[1])}<Glyph {tile} />{/each}</span
        ></a
      >
    {/each}
  </div>
</main>

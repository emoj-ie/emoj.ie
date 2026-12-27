<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import CollectionTile from '#lib/components/CollectionTile.svelte';
  import Poster from '#lib/components/Poster.svelte';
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

<main id="main-content" class="w-smileys-emotion">
  <Poster
    title="Collections"
    sub="Hand-picked emoji for every occasion, from Party Time to genuinely Irish Weather."
    glyph="🎁"
    crumbs={[{ label: 'Home', href: '/' }, { label: 'Collections' }]}
  />
  <div class="tiles">
    {#each data.collections as c (c.slug)}
      <CollectionTile
        slug={c.slug}
        title={c.title.replace(/\s*\p{Extended_Pictographic}.*$/u, '')}
        glyphs={c.preview.slice(0, 4).map((p) => p.emoji)}
      />
    {/each}
  </div>
</main>

<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import CollectionTile from '#lib/components/CollectionTile.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import { t } from '#lib/i18n/messages';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const ga = $derived(data.locale === 'ga');
  const title = $derived(ga ? 'Bailiúcháin emoji' : 'Emoji collections');
  const description = $derived(
    ga
      ? 'Emoji roghnaithe do gach ócáid: cóisirí, oícheanta cluthara, Oíche Shamhna agus aimsir na hÉireann.'
      : 'Hand-picked emoji for every occasion — parties, cozy nights, spooky season and genuinely Irish weather. Browse, copy, enjoy.'
  );
  const canonicalUrl = $derived(`${SITE_URL}${ga ? '/ga' : ''}/collections/`);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, description, canonicalUrl)]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="w-smileys-emotion">
  <Poster
    title={t(data.locale, 'collectionsTitle')}
    sub={ga
      ? 'Emoji roghnaithe do gach ócáid, ó Am Cóisire go hAimsir na hÉireann.'
      : 'Hand-picked emoji for every occasion, from Party Time to genuinely Irish Weather.'}
    glyph="🎁"
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: t(data.locale, 'collectionsTitle') },
    ]}
  />
  <div class="tiles">
    {#each data.collections as c (c.slug)}
      <CollectionTile
        slug={c.slug}
        title={c.title}
        glyphs={c.preview.slice(0, 4).map((p) => p.emoji)}
      />
    {/each}
  </div>
</main>

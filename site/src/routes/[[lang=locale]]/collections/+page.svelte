<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import ColourTiles from '#lib/components/ColourTiles.svelte';
  import CollectionTile from '#lib/components/CollectionTile.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import { t } from '#lib/i18n/messages';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const ga = $derived(data.locale === 'ga');
  const title = $derived(
    ga ? 'Bailiúcháin emoji le cóipeáil | emoj.ie' : 'Emoji collections to copy and paste | emoj.ie'
  );
  const description = $derived(
    ga
      ? 'Emoji roghnaithe do gach ócáid: an Nollaig, laethanta breithe, bainiseacha, Lá Fhéile Pádraig, Oíche Shamhna, comhghairdeas agus eile.'
      : 'Hand-picked emoji for every occasion: Christmas, birthdays, weddings, St Patrick’s Day, Halloween, congratulations and more. Tap to copy.'
  );
  const canonicalUrl = $derived(`${SITE_URL}${ga ? '/ga' : ''}/collections/`);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, description, canonicalUrl)]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="w-smileys-emotion">
  <Poster
    title={t(data.locale, 'collectionsTitle')}
    sub={ga
      ? 'Emoji roghnaithe do gach ócáid, ó lá breithe go haimsir na hÉireann.'
      : 'Hand-picked emoji for every occasion, from birthdays to Irish weather.'}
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
  <ColourTiles locale={data.locale} also="collections" />
</main>

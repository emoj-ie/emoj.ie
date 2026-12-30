<script lang="ts">
  import MeaningList from '#lib/components/MeaningList.svelte';
  import Cards from '#lib/components/Cards.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { tileHref } from '#lib/data/tiles';
  import { t } from '#lib/i18n/messages';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const title = $derived(`${data.words.seo} | emoj.ie`);
  const root = $derived(`${ga ? '/ga' : ''}/`);
  const home = $derived(`https://emoj.ie${root}`);
  const canonicalUrl = $derived(`${home}emoji-meanings/${data.slug}/`);
  const jsonLd = $derived([
    organizationSchema(),
    webPageSchema(title, data.words.description, canonicalUrl),
    breadcrumbSchema([
      { name: t(data.locale, 'breadcrumbHome'), url: home },
      { name: t(data.locale, 'emojiMeanings'), url: `${home}emoji-meanings/` },
      { name: data.words.title, url: canonicalUrl },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      name: data.words.title,
      url: canonicalUrl,
      hasDefinedTerm: data.sections.flatMap((s) =>
        s.items.map(({ tile, meaning }) => ({
          '@type': 'DefinedTerm',
          name: `${tile[0]} ${tile[2]}`,
          ...(meaning ? { description: meaning } : {}),
          url: `https://emoj.ie${tileHref(tile, ga)}`,
        }))
      ),
    },
  ]);
</script>

<SeoHead
  {title}
  description={data.words.description}
  {canonicalUrl}
  {jsonLd}
  alternates={data.alternates}
/>

<main id="main-content" class="w-{data.world}">
  <Poster
    title={data.words.title}
    sub={t(data.locale, 'tapToCopy')}
    glyph={data.glyph}
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: root },
      { label: t(data.locale, 'emojiMeanings'), href: `${root}emoji-meanings/` },
      { label: data.words.title },
    ]}
  />
  <nav class="jump" aria-label={ga ? 'Ar an leathanach seo' : 'On this page'}>
    {#each data.sections as s, i (s.name)}<a href="#s{i + 1}">{s.name}</a>{/each}
  </nav>
  {#each data.sections as s, i (s.name)}
    <h2 id="s{i + 1}">{s.name}</h2>
    <MeaningList items={s.items} locale={data.locale} world={data.world} />
  {/each}
  <h2>{t(data.locale, 'emojiMeanings')}</h2>
  <Cards cards={data.cards} />
</main>

<style>
  .jump {
    display: flex;
    flex-wrap: wrap;
    gap: 1px;
    background: var(--line);
  }
  .jump a {
    flex: 1 0 auto;
    display: grid;
    place-items: center;
    min-height: 48px;
    padding: 0 14px;
    background: var(--bg);
    font-weight: 700;
  }
  .jump a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  h2 {
    padding: 12px var(--g) 11px;
    background: var(--slab);
    color: var(--slab-fg);
    font-size: 1.375rem;
    font-weight: 900;
    letter-spacing: -0.04em;
    line-height: 1.1;
    /* No row of links stays under the header here. */
    scroll-margin-top: -54px;
  }
  @media (width >= 1000px) {
    h2 {
      scroll-margin-top: 0;
    }
  }
</style>

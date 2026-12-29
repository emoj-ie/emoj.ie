<script lang="ts">
  import ColourTiles from '#lib/components/ColourTiles.svelte';
  import MeaningList from '#lib/components/MeaningList.svelte';
  import MeaningTiles from '#lib/components/MeaningTiles.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { tileHref } from '#lib/data/tiles';
  import { t } from '#lib/i18n/messages';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const heading = $derived(t(data.locale, 'heartMeanings'));
  const title = $derived(
    ga
      ? 'Bríonna na gcroíthe emoji, de réir datha: ❤️ 🧡 💛 💚 💙 💜 | emoj.ie'
      : 'Heart emoji meanings by colour: ❤️ 🧡 💛 💚 💙 💜 | emoj.ie'
  );
  const description = $derived(
    ga
      ? 'Cad a chiallaíonn gach croí emoji: dearg, flannbhuí, buí, glas, gorm, corcra, bándearg, donn, dubh, liath agus bán, agus na croíthe eile.'
      : 'What every heart emoji means: red, orange, yellow, green, blue, purple, pink, brown, black, grey and white, plus broken, mending and sparkling hearts.'
  );
  const home = $derived(`https://emoj.ie${ga ? '/ga' : ''}/`);
  const canonicalUrl = $derived(`${home}heart-emoji-meanings/`);
  const sections = $derived([
    { name: ga ? 'Dathanna' : 'Heart colours', hearts: data.colours },
    { name: ga ? 'Croíthe eile' : 'More hearts', hearts: data.others },
  ]);
  const jsonLd = $derived([
    organizationSchema(),
    webPageSchema(title, description, canonicalUrl),
    breadcrumbSchema([
      { name: t(data.locale, 'breadcrumbHome'), url: home },
      { name: t(data.locale, 'emojiMeanings'), url: `${home}emoji-meanings/` },
      { name: heading, url: canonicalUrl },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      name: heading,
      url: canonicalUrl,
      hasDefinedTerm: [...data.colours, ...data.others].map(({ tile, meaning }) => ({
        '@type': 'DefinedTerm',
        name: `${tile[0]} ${tile[2]}`,
        description: meaning,
        url: `https://emoj.ie${tileHref(tile, ga)}`,
      })),
    },
  ]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="w-smileys-emotion">
  <Poster
    title={heading}
    sub={t(data.locale, 'tapToCopy')}
    glyph="❤️"
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: t(data.locale, 'emojiMeanings'), href: `${ga ? '/ga' : ''}/emoji-meanings/` },
      { label: heading },
    ]}
  />
  {#each sections as section (section.name)}
    <h2>{section.name}</h2>
    <MeaningList items={section.hearts} locale={data.locale} world="smileys-emotion" />
  {/each}
  <h2>{t(data.locale, 'emojiMeanings')}</h2>
  <MeaningTiles locale={data.locale} except="hearts" />
  <h2>{t(data.locale, 'byColour')}</h2>
  <ColourTiles locale={data.locale} also="hearts" />
</main>

<style>
  h2 {
    padding: 12px var(--g) 11px;
    background: var(--slab);
    color: var(--slab-fg);
    font-size: 1.375rem;
    font-weight: 900;
    letter-spacing: -0.04em;
    line-height: 1.1;
  }
</style>

<script lang="ts">
  import ColourTiles from '#lib/components/ColourTiles.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { tileHref } from '#lib/data/tiles';
  import { t } from '#lib/i18n/messages';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';
  import { tapTile } from '#lib/utils/tap';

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
      { label: heading },
    ]}
  />
  {#each sections as section (section.name)}
    <h2>{section.name}</h2>
    <div class="hearts">
      {#each section.hearts as { tile, meaning } (tile[1])}
        <article>
          <button
            class="c e"
            aria-label="{t(data.locale, 'copy')} {tile[2]}"
            onclick={(e) => tapTile(tile, e.currentTarget, 'grid', 'smileys-emotion')}
            >{tile[0]}</button
          >
          <div>
            <h3><a href={tileHref(tile, ga)}>{tile[2]}</a></h3>
            <p>{meaning}</p>
          </div>
        </article>
      {/each}
    </div>
  {/each}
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
  .hearts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
  }
  article {
    display: grid;
    grid-template-columns: 96px minmax(0, 1fr);
    box-shadow: inset -1px -1px 0 var(--line);
  }
  button {
    min-height: 104px;
    font-size: 60px;
  }
  article > div {
    align-self: center;
    padding: 14px var(--g) 16px 4px;
  }
  h3 {
    margin: 0;
    font-size: 1.1875rem;
    font-weight: 800;
    letter-spacing: -0.03em;
  }
  h3 a::first-letter {
    text-transform: uppercase;
  }
  h3 a {
    display: inline-block;
    padding-block: 4px;
  }
  h3 a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  p {
    font-size: 1rem;
    line-height: 1.35;
    text-wrap: pretty;
  }
  @media (width >= 640px) {
    .hearts {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (width >= 1100px) {
    .hearts {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>

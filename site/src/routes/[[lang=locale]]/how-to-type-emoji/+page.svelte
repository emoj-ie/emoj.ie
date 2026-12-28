<script lang="ts">
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { t } from '#lib/i18n/messages';
  import { faqSchema } from '#lib/utils/faq';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const WORLDS = [
    'travel-places',
    'people-body',
    'food-drink',
    'animals-nature',
    'activities',
    'objects',
    'symbols',
    'smileys-emotion',
  ];

  const ga = $derived(data.locale === 'ga');
  const heading = $derived(t(data.locale, 'howToType'));
  const title = $derived(
    ga
      ? 'Conas emoji a chlóscríobh: Windows, Mac, fón | emoj.ie'
      : 'How to type emoji on Windows, Mac, iPhone and Android | emoj.ie'
  );
  const description = $derived(
    ga
      ? 'Na heochracha a osclaíonn na emoji ar Windows, Mac, Chromebook, Linux, iPhone agus Android, agus conas iad a chlóscríobh le cód.'
      : 'The keys that open emoji on Windows, Mac, Chromebook, Linux, iPhone and Android, and how to type them by code or short name.'
  );
  const home = $derived(`https://emoj.ie${ga ? '/ga' : ''}/`);
  const canonicalUrl = $derived(`${home}how-to-type-emoji/`);
  const jsonLd = $derived([
    organizationSchema(),
    webPageSchema(title, description, canonicalUrl),
    breadcrumbSchema([
      { name: t(data.locale, 'breadcrumbHome'), url: home },
      { name: heading, url: canonicalUrl },
    ]),
    faqSchema(data.ways),
  ]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="w-home">
  <Poster
    title={heading}
    glyph="⌨️"
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: heading },
    ]}
  />
  <div class="ways">
    {#each data.ways as way, i (way.id)}
      <section id={way.id} class="w-{WORLDS[i]}">
        <h2>{way.name}</h2>
        <kbd>{way.keys}</kbd>
        <h3>{way.q}</h3>
        <p>{way.a}</p>
      </section>
    {/each}
  </div>
</main>

<style>
  .ways {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  section {
    display: grid;
    grid-template-rows: auto auto auto 1fr;
    align-content: start;
    box-shadow: inset -1px -1px 0 var(--line);
  }
  h2 {
    padding: 14px var(--g) 0;
    background: var(--f);
    color: var(--t);
    font-size: 1.0625rem;
    font-weight: 800;
    letter-spacing: -0.02em;
  }
  kbd {
    display: flex;
    align-items: end;
    min-height: 76px;
    padding: 6px var(--g) 12px;
    background: var(--f);
    color: var(--t);
    font: 900 2rem/1 var(--font);
    letter-spacing: -0.05em;
  }
  h3 {
    margin: 0;
    padding: 14px var(--g) 0;
    font-size: 1.0625rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.2;
  }
  p {
    padding: 6px var(--g) 18px;
    line-height: 1.4;
    text-wrap: pretty;
  }
  @media (width >= 600px) {
    .ways {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (width >= 1000px) {
    .ways {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    kbd {
      min-height: 110px;
    }
  }
</style>

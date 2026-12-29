<script lang="ts">
  import MeaningTiles from '#lib/components/MeaningTiles.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { t } from '#lib/i18n/messages';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const heading = $derived(t(data.locale, 'emojiMeanings'));
  const title = $derived(
    ga
      ? 'Bríonna emoji: aghaidheanna, lámha, croíthe | emoj.ie'
      : 'Emoji meanings: faces, hands, hearts and more | emoj.ie'
  );
  const description = $derived(
    ga
      ? 'Cad a chiallaíonn gach emoji: aghaidheanna, lámha, croíthe, ainmhithe, bia agus bratacha.'
      : 'What every emoji means: smiley faces, hands, hearts, animals, food and flags, with each one ready to copy.'
  );
  const home = $derived(`https://emoj.ie${ga ? '/ga' : ''}/`);
  const canonicalUrl = $derived(`${home}emoji-meanings/`);
  const jsonLd = $derived([
    organizationSchema(),
    webPageSchema(title, description, canonicalUrl),
    breadcrumbSchema([
      { name: t(data.locale, 'breadcrumbHome'), url: home },
      { name: heading, url: canonicalUrl },
    ]),
  ]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="w-symbols">
  <Poster
    title={heading}
    sub={ga
      ? 'Aghaidheanna, lámha, croíthe, ainmhithe, bia agus bratacha.'
      : 'Faces, hands, hearts, animals, food and flags.'}
    glyph="🤔"
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: heading },
    ]}
  />
  <MeaningTiles locale={data.locale} />
</main>

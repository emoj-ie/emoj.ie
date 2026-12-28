<script lang="ts">
  import ColourTiles from '#lib/components/ColourTiles.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { t } from '#lib/i18n/messages';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const heading = $derived(t(data.locale, 'byColour'));
  const title = $derived(
    ga
      ? 'Emoji de réir datha le cóipeáil: 🔴 🟠 🟡 🟢 🔵 🟣 | emoj.ie'
      : 'Emoji by colour to copy and paste: 🔴 🟠 🟡 🟢 🔵 🟣 | emoj.ie'
  );
  const description = $derived(
    ga
      ? 'Emoji le cóipeáil de réir datha: dearg, oráiste, buí, glas, gorm, corcra, bándearg, donn, dubh agus bán.'
      : 'Emoji to copy and paste by colour: red, orange, yellow, green, blue, purple, pink, brown, black and white.'
  );
  const home = $derived(`https://emoj.ie${ga ? '/ga' : ''}/`);
  const canonicalUrl = $derived(`${home}emoji-by-colour/`);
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

<main id="main-content" class="w-home">
  <Poster
    title={heading}
    sub={ga ? 'Deich ndath, ó dhearg go bán.' : 'Ten colours, from red to white.'}
    glyph="🎨"
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: heading },
    ]}
  />
  <ColourTiles locale={data.locale} also="none" />
</main>
